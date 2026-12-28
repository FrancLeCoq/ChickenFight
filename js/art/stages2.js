/* Trois arènes de plus : la foire, le marais, l'arène des taureaux. */
(() => {
  'use strict';
  const R = window.CFRig, { TAU, INK, lit, dim, mix, lin, ball, pen, ell, poly, smooth, line } = R, ST = window.CFStages, { glow, rng, clouds, smoke, rect, speck, flameAt, G, H } = ST, { sky, hills, floor, leaves, grass, flies } = ST.kit;
  const NEON = ['#ff4f8b', '#ffd54a', '#4fd8ff', '#7dff9a', '#ff8a3a'];

  /** Chapiteau rayé. */
  function tent(c, x, y, w, h, a, b) {
    const n = 8; for (let i = 0; i < n; i++) { const x0 = x - w / 2 + i * w / n, x1 = x0 + w / n, t0 = x + (x0 - x) * .06, t1 = x + (x1 - x) * .06; c.beginPath(); c.moveTo(t0, y - h); c.quadraticCurveTo(x + (x0 - x) * .4, y - h * .62, x0, y - h * .45); c.lineTo(x1, y - h * .45); c.quadraticCurveTo(x + (x1 - x) * .4, y - h * .62, t1, y - h); c.closePath(); c.fillStyle = lin(c, 0, y - h, 0, y - h * .4, i & 1 ? lit(a, .15) : lit(b, .15), i & 1 ? dim(a, .2) : dim(b, .15)); c.fill(); c.fillStyle = lin(c, 0, y - h * .45, 0, y, i & 1 ? a : b, i & 1 ? dim(a, .5) : dim(b, .42)); c.fillRect(x0, y - h * .45, w / n + .5, h * .45); }
    for (let i = 0; i < n * 2; i++) { ell(c, x - w / 2 + (i + .5) * w / n / 2, y - h * .45, w / n / 4, 7); pen(c, i & 1 ? '#ffd54a' : '#fff3d0', 1.3); }
    line(c, [x, y - h, x, y - h - 24], INK, 4); poly(c, [x, y - h - 24, x + 22, y - h - 17, x, y - h - 10]); pen(c, '#ffd54a', 1.8);
  }
  function mangrove(c, x, y, s, col) { c.strokeStyle = col; c.lineCap = 'round'; for (const [a, b, w] of [[-34, -8, 7], [-18, -3, 8], [16, 3, 8], [32, 8, 6]]) { c.lineWidth = w * s; c.beginPath(); c.moveTo(x + a * s, y); c.quadraticCurveTo(x + a * .9 * s, y - 40 * s, x + b * s, y - 62 * s); c.stroke(); } c.lineWidth = 21 * s; c.beginPath(); c.moveTo(x, y - 56 * s); c.quadraticCurveTo(x + 9 * s, y - 130 * s, x - 7 * s, y - 230 * s); c.stroke(); c.lineWidth = 10 * s; c.beginPath(); c.moveTo(x + 2, y - 130 * s); c.quadraticCurveTo(x + 40 * s, y - 160 * s, x + 74 * s, y - 210 * s); c.moveTo(x, y - 150 * s); c.quadraticCurveTo(x - 40 * s, y - 170 * s, x - 66 * s, y - 226 * s); c.stroke(); }

  Object.assign(ST.STAGES, {
    foire: {
      rim: '#ff9ad0', shade: 'rgba(60,10,90,.2)', dust: '#c9a2c0',
      layers: [
        [0, (c, W) => { sky(c, W, ['#0e0a3a', '#3a1668', '#8a2a86', '#e0568a', '#ffb07a']); const r = rng(77); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.2 + r() * .7})`; c.fillRect(r() * W, r() * 150, 1.4, 1.4); } glow(c, 330, 262, 280, 'rgba(255,150,120,.6)'); clouds(c, W, 61, 6, 60, 150, '#ff9ab8', .2); }],
        [.2, (c, W) => { hills(c, W, 262, 18, 62, '#4a1a68', '#2a0f48'); const x0 = 560; c.strokeStyle = '#3a1560'; c.lineWidth = 7; c.beginPath(); for (let x = x0; x < W + 20; x += 6) { const y = 214 - Math.abs(Math.sin((x - x0) * .021)) * 92; x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.lineWidth = 2.4; for (let x = x0; x < W; x += 17) { const y = 214 - Math.abs(Math.sin((x - x0) * .021)) * 92; c.beginPath(); c.moveTo(x, y); c.lineTo(x, 270); c.moveTo(x, y + 10); c.lineTo(x + 17, 262); c.stroke(); } }],
        [.55, (c, W) => {
          tent(c, 480, 290, 250, 190, '#e0304a', '#fff1d8'); glow(c, 480, 262, 90, 'rgba(255,200,110,.7)'); poly(c, [450, 290, 462, 232, 498, 232, 510, 290]); pen(c, '#2a0f3a', 2.6); tent(c, 730, 292, 170, 130, '#2f6fd0', '#ffe9b0');
          for (const [x, a, t] of [[36, '#ff8a3a', 'TIR'], [606, '#33b86a', 'POP']]) { rect(c, x, 214, 92, 78, lin(c, 0, 214, 0, 292, '#7a3c5a', '#3a1636'), 2.6); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x - 6 + i * 17.4, 196); c.lineTo(x + 11.4 + i * 17.4, 196); c.lineTo(x + 11.4 + i * 17.4, 214); c.arc(x + 2.7 + i * 17.4, 214, 8.7, 0, Math.PI); c.closePath(); pen(c, i & 1 ? '#fff3dc' : a, 1.8); } glow(c, x + 46, 240, 52, 'rgba(255,200,120,.6)'); rect(c, x + 6, 256, 80, 8, '#ffcf73', 1.8); c.font = 'bold 15px Arial'; c.textAlign = 'center'; c.fillStyle = '#ffe9a8'; c.fillText(t, x + 46, 246); }
        }],
        [1, (c, W) => { floor(c, W, 270, '#a8567a', '#3a1640', { step: 70, line: 'rgba(40,8,50,.35)' }); speck(c, W, 276, 356, 260, 63, ['#ffd54a', '#ff6aa8', '#6ad8ff', '#fff', '#7dff9a'], 2.2);
          // Le ring : poteaux et trois cordes
          for (const x of [40, 330, 660, 950]) { rect(c, x, 196, 13, 80, lin(c, x, 0, x + 13, 0, '#ffd54a', '#a8641a'), 2.4); ell(c, x + 6.5, 193, 8, 7); pen(c, '#ff4f6e', 2); } for (const [y, q] of [[208, '#ff4f6e'], [228, '#fff'], [248, '#4fb8ff']]) { line(c, [46, y, 956, y], INK, 6.4); line(c, [46, y, 956, y], q, 3.6); } }]
      ],
      mid(c, t, par) { const x = 214 - par(.2), y = 146, r = 92; c.save(); poly(c, [x - 40, 268, x, y, x + 40, 268]); c.strokeStyle = '#4a1f78'; c.lineWidth = 7; c.stroke(); c.translate(x, y); c.rotate(t * .22); c.strokeStyle = '#6a2f9a'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * .8, 0, TAU); for (let i = 0; i < 12; i++) { c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 12) * r, Math.sin(i * TAU / 12) * r); } c.stroke(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, X = Math.cos(a) * r, Y = Math.sin(a) * r; c.fillStyle = NEON[(i + (t * 3 | 0)) % 5]; c.beginPath(); c.arc(X, Y, 3.2, 0, TAU); c.fill(); c.save(); c.translate(X, Y); c.rotate(-t * .22); c.fillStyle = NEON[i % 5]; c.beginPath(); c.arc(0, 11, 8, 0, Math.PI); c.fill(); c.fillRect(-8, 3, 16, 2); c.restore(); } c.restore(); },
      live(c, t, par) {
        for (let k = 0; k < 2; k++) for (let i = 0; i < 34; i++) { const x = i * 30 - par(1) + (k ? 15 : 0); if (x < -10 || x > 660) continue; const y = 58 + k * 26 + Math.sin(i / 34 * Math.PI * 5) * -13; c.fillStyle = NEON[(i + k) % 5]; c.globalAlpha = Math.sin(t * 5 + i * 1.7 + k) > -.3 ? 1 : .35; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } c.globalAlpha = 1;
        for (let i = 0; i < 5; i++) { const x = 560 + (i - 2) * 11 - par(1), y = 176 + Math.sin(t * 1.4 + i) * 5 - (i % 2) * 15; line(c, [560 - par(1), 238, x, y + 12], 'rgba(255,255,255,.6)', 1); ell(c, x, y, 9.5, 12); pen(c, ball(c, x - 2, y - 3, 12, NEON[i]), 1.8); }
      }
    },
    bayou: {
      rim: '#9affc8', shade: 'rgba(4,40,50,.26)', dust: '#7fa890',
      layers: [
        [0, (c, W) => { sky(c, W, ['#04141f', '#0b3442', '#1c6a62', '#5fae7a', '#d8e88a']); glow(c, 430, 120, 200, 'rgba(230,255,170,.8)'); ell(c, 430, 120, 52, 52); c.fillStyle = lin(c, 390, 70, 470, 170, '#fdffe0', '#c8e08a'); c.fill(); for (const q of [[414, 108, 11], [448, 132, 14], [436, 92, 7]]) { ell(c, ...q, q[2] * .8); c.fillStyle = 'rgba(130,170,90,.32)'; c.fill(); } clouds(c, W, 71, 7, 80, 190, '#0d3f48', .5); }],
        [.22, (c, W) => { hills(c, W, 256, 40, 72, '#1d5a56', '#0f3a40'); for (const [x, s] of [[70, .8], [240, .62], [560, .74], [700, .9]]) mangrove(c, x, 268, s, '#123f44'); leaves(c, W, 0, 31, 24, '#1a5a50', '#0d3a3a', 1); }],
        [.55, (c, W) => {
          // Cabane sur pilotis, lanterne allumée
          for (const x of [262, 318, 372]) rect(c, x, 226, 9, 66, '#4a3524', 2); rect(c, 246, 158, 148, 72, lin(c, 0, 158, 0, 230, '#8a6240', '#46301f'), 2.8); for (let i = 1; i < 6; i++) line(c, [246, 158 + i * 12, 394, 158 + i * 12], 'rgba(30,16,8,.4)', 1.4); poly(c, [230, 162, 262, 112, 380, 108, 412, 160]); pen(c, lin(c, 0, 108, 0, 162, '#7d8a6a', '#3d4a3a'), 2.8); rect(c, 270, 178, 34, 32, '#ffd36a', 2.4); line(c, [287, 178, 287, 210], INK, 2.4); rect(c, 334, 176, 32, 54, '#2f1d12', 2.4); glow(c, 287, 194, 84, 'rgba(255,190,80,.75)'); rect(c, 236, 228, 170, 8, '#6a4a30', 2.4); glow(c, 402, 178, 46, 'rgba(255,200,90,.9)'); rect(c, 396, 170, 11, 15, '#ffe08a', 1.8);
          for (const [x, s] of [[126, 1.15], [540, 1.05], [748, 1.25]]) { mangrove(c, x, 292, s, '#0c2c30'); mangrove(c, x + 1.5, 291, s * .97, '#2a5a4c'); } leaves(c, W, 0, 40, 34, '#2f7a56', '#12463e', 1);
        }],
        [1, (c, W) => {
          c.fillStyle = lin(c, 0, 262, 0, H, '#2f7f74', '#0d3036'); c.fillRect(0, 262, W, 100); for (const [x, y, r] of [[60, 270, 26], [210, 267, 20], [470, 268, 24], [840, 269, 28], [930, 266, 18]]) { ell(c, x, y, r, r * .2); pen(c, lin(c, x - r, 0, x + r, 0, '#8fd06a', '#3a8a4a'), 1.8); } for (const x of [66, 474, 846]) { for (let i = -2; i < 3; i++) R.feather(c, x, 268, -Math.PI / 2 + i * .42, 14, 6, '#ff9ad0', '#d0508a', 1.3); ell(c, x, 266, 3, 3); c.fillStyle = '#ffe26a'; c.fill(); }
          // Ponton de planches
          c.fillStyle = lin(c, 0, 278, 0, H, '#a07a4e', '#4a3222'); c.fillRect(0, 278, W, 90); c.strokeStyle = 'rgba(40,22,12,.6)'; c.lineWidth = 2; for (let x = -W; x < W * 2; x += 38) { c.beginPath(); c.moveTo(W / 2 + (x - W / 2) * .8, 278); c.lineTo(W / 2 + (x - W / 2) * 1.25, H); c.stroke(); } rect(c, -6, 274, W + 12, 7, '#c79a62', 2.2); speck(c, W, 284, 356, 150, 73, ['#c79a62', '#3a2618', '#6f9a5a']);
          for (let x = 24; x < W; x += 158) { rect(c, x, 226, 15, 54, lin(c, x, 0, x + 15, 0, '#a8804f', '#4f3622'), 2.4); ell(c, x + 7.5, 226, 7.5, 3); pen(c, '#d0a86e', 1.8); c.beginPath(); c.moveTo(x + 14, 238); c.quadraticCurveTo(x + 86, 264, x + 158, 238); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#d8b880'; c.lineWidth = 3; c.stroke(); }
          for (let i = 0; i < 20; i++) { const x = i * 53 + 14; for (const o of [0, 7]) { line(c, [x + o, 276, x + o + 2, 236 - o * 2], '#1f4a34', 2.4); ell(c, x + o + 2, 236 - o * 2, 3, 9); pen(c, '#8a5a30', 1.4); } }
        }]
      ],
      live(c, t, par) {
        for (let i = 0; i < 3; i++) { const x = 180 + i * 300 - par(1), u = Math.max(0, Math.sin(t * .5 + i * 2.1)); if (u > .05) { c.save(); c.globalAlpha = Math.min(1, u * 3); for (const d of [0, 15]) { ell(c, x + d, 268 - u * 6, 6, 5); pen(c, '#3f7f42', 1.6); ell(c, x + d + 1, 267 - u * 6, 2.6, 2.6); c.fillStyle = '#ffe13a'; c.fill(); } c.restore(); } }
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = ((i * 150 + t * 9) % 900) - 120; const g = c.createRadialGradient(x, 262, 4, x, 262, 130); g.addColorStop(0, 'rgba(150,230,200,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 130, 200, 260, 110); } c.restore(); flies(c, t, '#d8ff7a', 24);
      }
    },
    arene: {
      rim: '#ffe09a', shade: 'rgba(110,30,20,.16)', dust: '#f0c27a',
      layers: [
        [0, (c, W) => { sky(c, W, ['#1f7fd0', '#4fb0e8', '#a8dcf0', '#ffe9b8', '#ffd08a']); glow(c, 200, 60, 210, 'rgba(255,250,210,.95)'); clouds(c, W, 81, 6, 40, 110, '#ffffff', .75); }],
        [.3, (c, W) => {
          // Gradins : trois étages d'arcades et une foule en couleurs
          c.beginPath(); c.moveTo(0, 104); c.quadraticCurveTo(W / 2, 64, W, 104); c.lineTo(W, 300); c.lineTo(0, 300); c.closePath(); c.fillStyle = lin(c, 0, 70, 0, 280, '#f0b872', '#b8643a'); c.fill();
          const Y = x => 104 - Math.sin(x / W * Math.PI) * 20; for (let x = 6; x < W; x += 34) { const y = Y(x); c.beginPath(); c.moveTo(x, y + 44); c.lineTo(x, y + 22); c.arc(x + 12, y + 22, 12, Math.PI, 0); c.lineTo(x + 24, y + 44); c.closePath(); c.fillStyle = '#6a2f28'; c.fill(); c.strokeStyle = '#ffe0a8'; c.lineWidth = 2; c.stroke(); }
          const r = rng(83), cs = ['#d8343a', '#ffd54a', '#fff3dc', '#3a7fd0', '#2f9a5a', '#e07ab0', '#f08a3a']; for (let k = 0; k < 6; k++) { c.fillStyle = k & 1 ? 'rgba(90,30,24,.4)' : 'rgba(255,225,170,.25)'; c.fillRect(0, 158 + k * 17, W, 17); for (let x = 4; x < W; x += 10.5) { const X = x + r() * 4, y = 170 + k * 17 - r() * 3; c.fillStyle = cs[(r() * 7) | 0]; c.beginPath(); c.arc(X, y + 5, 5.4, Math.PI, 0); c.fill(); c.fillStyle = ['#f0c49a', '#c98d5a', '#8a5636'][(r() * 3) | 0]; c.beginPath(); c.arc(X, y - 2, 3.5, 0, TAU); c.fill(); if (r() > .7) { c.fillStyle = '#fff3dc'; c.fillRect(X - 6, y - 5.5, 12, 1.8); } } }
        }],
        [.6, (c, W) => { for (let i = 0; i < 9; i++) { const x = 40 + i * 98; line(c, [x, 60, x, 168], INK, 6); line(c, [x, 60, x, 168], '#c98d3a', 3.4); } for (const x of [190, 640]) { smooth(c, [x - 40, 190, x - 34, 150, x, 138, x + 34, 150, x + 40, 190]); pen(c, lin(c, 0, 138, 0, 190, '#d8303a', '#7a1420'), 2.6); for (let i = -2; i < 3; i++) line(c, [x, 140, x + i * 17, 188], '#ffd54a', 1.8); } }],
        [1, (c, W) => {
          floor(c, W, 270, '#f2c06a', '#a85c2c', { line: 'rgba(130,60,20,.1)' }); speck(c, W, 276, 356, 320, 84, ['#ffe0a0', '#c07a3a', '#8a4a24']); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.4; c.beginPath(); c.ellipse(W / 2, 372, 430, 74, 0, Math.PI, TAU); c.stroke(); c.strokeStyle = 'rgba(214,40,50,.75)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(W / 2, 372, 396, 62, 0, Math.PI, TAU); c.stroke();
          // Barrière rouge de l'arène, avec ses refuges
          rect(c, -6, 214, W + 12, 60, lin(c, 0, 214, 0, 274, '#e03a34', '#841a22'), 3); rect(c, -6, 208, W + 12, 9, '#fff0d0', 2.4); for (let x = 0; x < W; x += 40) line(c, [x, 218, x, 272], 'rgba(70,8,14,.5)', 1.8); line(c, [0, 256, W, 256], '#fff0d0', 4);
          for (const x of [150, 500, 850]) { ell(c, x, 238, 17, 17); pen(c, '#ffd54a', 2.4); smooth(c, [x - 10, 232, x - 13, 226, x - 4, 232, x + 4, 232, x + 13, 226, x + 10, 232, x + 5, 246, x, 249, x - 5, 246]); c.fillStyle = '#841a22'; c.fill(); }
        }]
      ],
      live(c, t, par) {
        for (let i = 0; i < 9; i++) { const x = 40 + i * 98 - par(.6); if (x < -40 || x > 680) continue; c.beginPath(); c.moveTo(x, 62); for (let k = 0; k <= 6; k++) c.lineTo(x + k * 7, 62 + Math.sin(t * 5 + k * .8 + i) * 3); for (let k = 6; k >= 0; k--) c.lineTo(x + k * 7, 88 + Math.sin(t * 5 + k * .8 + i) * 3); c.closePath(); pen(c, i & 1 ? '#ffd54a' : '#e0303a', 1.8); }
        // Confettis et roses lancés des gradins
        for (let i = 0; i < 26; i++) { const k = (t * (.13 + i % 4 * .02) + i * .137) % 1, x = (i * 83 + Math.sin(t * 1.6 + i) * 16) % 660; c.save(); c.translate(x, 90 + k * 210); c.rotate(t * 3 + i); c.fillStyle = ['#ff4a5e', '#ffd54a', '#fff'][i % 3]; c.globalAlpha = Math.min(1, (1 - k) * 4); c.fillRect(-2.5, -1.5, 5, 3); c.restore(); }
      }
    }
  });
})();
