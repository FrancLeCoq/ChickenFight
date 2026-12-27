/* La Street : ville nocturne à défilement infini (plans raccordables). */
(() => {
  'use strict';
  const { TAU, INK, lit, dim, lin, ball, pen, ell, poly, smooth, line } = window.CFRig;
  const S = window.CFStages, { G, H, VW, glow, rng, rect, car, clouds, smoke } = S;

  function windows(c, x, y, w, h, r, sx, sy, cols, p) { for (let i = x + 6; i < x + w - 7; i += sx) for (let j = y + 9; j < y + h - 8; j += sy) { const on = r() < p; c.fillStyle = on ? cols[(r() * cols.length) | 0] : 'rgba(6,8,26,.5)'; c.fillRect(i, j, sx * .52, sy * .56); } }
  function neon(c, txt, x, y, s, col, vert) {
    c.save(); c.font = `${s}px Bangers,Impact,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const put = (t, X, Y) => { c.shadowColor = col; c.shadowBlur = 26; c.lineWidth = 3.4; c.strokeStyle = col; c.strokeText(t, X, Y); c.shadowBlur = 8; c.lineWidth = 1.3; c.strokeStyle = '#fff'; c.strokeText(t, X, Y); };
    vert ? [...txt].forEach((ch, i) => put(ch, x, y + i * s * .98)) : put(txt, x, y); c.restore(); glow(c, x, y + (vert ? txt.length * s * .45 : 0), s * 3, col, .3);
  }
  function layer(W, res, f) { const cv = document.createElement('canvas'); cv.width = W * res; cv.height = H * res; const c = cv.getContext('2d'); c.scale(res, res); f(c, W); return { cv, W }; }

  function build(res) {
    const far = layer(800, res, (c, W) => {
      const r = rng(77); for (let x = 0; x < W - 20;) { const w = 40 + r() * 46, h = 120 + r() * 140; if (x + w > W) break; c.fillStyle = lin(c, 0, G - h, 0, G, '#1c2158', '#3a2f78'); c.fillRect(x, G - h - 20, w, h + 30); if (r() > .5) { c.fillRect(x + w * .3, G - h - 36, w * .4, 18); c.fillRect(x + w * .48, G - h - 62, 2.4, 30); c.fillStyle = '#ff4a5e'; c.fillRect(x + w * .48 - 1, G - h - 64, 4.4, 4); } windows(c, x, G - h - 20, w, h, r, 8, 12, ['#ffd98a', '#8fd0ff', '#ffb066'], .34); x += w + 4 + r() * 10; }
    });
    const mid = layer(960, res, (c, W) => {
      const cols = ['#4a2f6a', '#2f3f78', '#5a2f4f', '#2f5468', '#43347a', '#6a3a48'], sh = [['BAR', '#ff3d8b'], ['HÔTEL', '#39d5ff'], ['COCOTTE', '#ffb02e'], ['ŒUFS', '#7dff6a'], ['CINÉMA', '#ff5a4a'], ['CLUB', '#c46bff']], r = rng(23);
      for (let i = 0; i < 6; i++) {
        const x = i * 160 + 3, h = 150 + [38, 0, 62, 20, 48, 8][i], y = 274 - h, w = 152, col = cols[i];
        rect(c, x, y, w, h + 6, lin(c, x, y, x + w, 274, lit(col, .14), dim(col, .5), col), 3); rect(c, x - 4, y - 7, w + 8, 10, lit(col, .2), 2.4);
        for (let a = 0; a < 4; a++) for (let b = 0; b < Math.floor((h - 78) / 34); b++) { const on = r() > .45, X = x + 12 + a * 35, Y = y + 14 + b * 34; rect(c, X, Y, 22, 24, on ? lin(c, 0, Y, 0, Y + 24, '#ffe6a3', '#ff9d4a') : '#151a3e', 2); line(c, [X + 11, Y, X + 11, Y + 24], INK, 1.6); if (on) glow(c, X + 11, Y + 12, 26, 'rgba(255,180,90,.35)'); rect(c, X - 3, Y + 24, 28, 4, dim(col, .2), 1.6); }
        rect(c, x + 8, 216, w - 16, 62, '#120f2c', 2.6); const [t, nc] = sh[i]; c.fillStyle = lin(c, 0, 224, 0, 276, nc, 'rgba(20,10,40,.6)'); c.globalAlpha = .42; c.fillRect(x + 14, 224, w - 28, 52); c.globalAlpha = 1;
        for (let k = 0; k < 6; k++) { poly(c, [x + 4 + k * 24, 208, x + 28 + k * 24, 208, x + 29 + k * 24, 224, x + 3 + k * 24, 224]); pen(c, k & 1 ? '#f3e9da' : nc, 1.8); }
        i % 2 ? neon(c, t, x + w - 16, 274 - h + 26, 21, nc, true) : neon(c, t, x + w / 2, 196, 25, nc, false);
      }
      for (const x of [158, 640]) { c.strokeStyle = INK; c.lineWidth = 2; for (let y = 110; y < 206; y += 32) { c.strokeRect(x - 26, y, 52, 11); line(c, [x - 22, y + 11, x + 20, y + 32], '#20183f', 3); } }
    });
    const near = layer(1120, res, (c, W) => {
      c.fillStyle = lin(c, 0, 268, 0, H, '#5b5c80', '#1b1a36'); c.fillRect(0, 268, W, 100); c.fillStyle = '#8587ad'; c.fillRect(0, 268, W, 3);
      c.strokeStyle = 'rgba(14,12,34,.5)'; c.lineWidth = 1.6; for (let x = 0; x <= W; x += 56) { c.beginPath(); c.moveTo(x, 270); c.lineTo(x - 22, 322); c.stroke(); } c.beginPath(); c.moveTo(0, 290); c.lineTo(W, 290); c.stroke();
      rect(c, -6, 322, W + 12, 8, '#9a9cc0', 2); c.fillStyle = lin(c, 0, 330, 0, H, '#26253f', '#100f22'); c.fillRect(0, 330, W, 40); c.fillStyle = '#d9c56a'; for (let x = 20; x < W; x += 140) c.fillRect(x, 347, 66, 4);
      const cc = ['#c8303f', '#2f6fc9', '#e0a02a', '#3f8f6a']; [[60, 0], [355, 1], [640, 2], [930, 3]].forEach(([x, i]) => { ell(c, x + 64, 282, 74, 6); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); car(c, x, 280, 128, cc[i]); });
      for (const x of [250, 810]) { rect(c, x, 246, 24, 30, lin(c, x, 0, x + 24, 0, '#5fa37a', '#234a3a'), 2.4); rect(c, x - 3, 241, 30, 7, '#4a8a64', 2.2); } for (const x of [560, 1090]) { smooth(c, [x - 8, 278, x - 8, 256, x, 248, x + 8, 256, x + 8, 278]); pen(c, '#d8323f', 2.2); rect(c, x - 11, 262, 22, 5, '#ff6a6a', 1.8); }
      for (let x = 20; x < W; x += 280) { rect(c, x, 98, 6, 180, lin(c, x, 0, x + 6, 0, '#5a6288', '#23264a'), 2.2); line(c, [x + 3, 100, x + 14, 88, x + 32, 88], INK, 7.5); line(c, [x + 3, 100, x + 14, 88, x + 32, 88], '#4a5278', 4.4); smooth(c, [x + 24, 90, x + 28, 84, x + 48, 84, x + 52, 92]); pen(c, '#ffe9a8', 2.2); }
    });
    const cone = layer(1120, res * .6, (c, W) => { for (let x = 20; x < W; x += 280) { c.fillStyle = lin(c, 0, 92, 0, 320, 'rgba(255,224,140,.42)', 'rgba(255,200,90,0)'); poly(c, [x + 30, 92, x + 46, 92, x + 104, 322, x - 30, 322]); c.fill(); glow(c, x + 38, 90, 64, 'rgba(255,224,150,.75)'); c.save(); c.translate(x + 38, 306); c.scale(1, .2); glow(c, 0, 0, 92, 'rgba(255,214,120,.55)'); c.restore(); } });
    return { far, mid, near, cone, rim: '#9fc0ff', shade: 'rgba(12,14,60,.22)', dust: '#8d90b8', drops: Array.from({ length: 90 }, () => [Math.random(), Math.random(), .6 + Math.random() * .7]) };
  }
  function tile(c, L, off) { let x = -(((off % L.W) + L.W) % L.W); for (; x < VW; x += L.W) c.drawImage(L.cv, x, 0, L.W + .6, H); }

  function draw(c, C, cam, t) {
    if (cam.lite) { const b = C.bg ||= document.createElement('canvas'), r = Math.min(1, C.res); if (b.width !== Math.round(VW * r)) { b.width = Math.round(VW * r); b.height = Math.round(H * r); C.n = 0; } if ((C.n = (C.n || 0) + 1) % 3 === 1) { const o = b.getContext('2d'); o.setTransform(r, 0, 0, r, 0, 0); sky(o, C, cam, t); } c.drawImage(b, 0, 0, VW, H); } else sky(c, C, cam, t);
    const o = cam.x - VW / 2, layer = (L, p) => { const k = cam.z; c.save(); c.translate(VW / 2, G); c.scale(k, k); c.translate(-VW / 2, -G); tile(c, L, o * p); c.restore(); };
    layer(C.mid, .45); layer(C.near, 1); c.save(); c.globalCompositeOperation = 'lighter'; layer(C.cone, 1); c.restore();
  }
  function sky(c, C, cam, t) {
    const o = cam.x - VW / 2, m = cam.mood || {}, z = cam.z;
    c.fillStyle = lin(c, 0, 0, 0, G, '#060722', '#4a2f86', '#1a1c56'); c.fillRect(0, 0, VW, H);
    if (m.moon !== false) { glow(c, 500, 66, 130, 'rgba(200,215,255,.7)'); ell(c, 500, 66, 32, 32); c.fillStyle = '#f2f5ff'; c.fill(); c.fillStyle = 'rgba(150,165,215,.4)'; for (const q of [[490, 58, 7], [512, 72, 9], [498, 82, 5]]) { c.beginPath(); c.arc(...q, 0, TAU); c.fill(); } c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = .3 + Math.abs(Math.sin(t + i)) * .5; c.fillRect((i * 83) % VW, (i * 47) % 130, 1.4, 1.4); } c.globalAlpha = 1; }
    if (m.weather !== 'clear') { c.save(); c.translate(-((t * 7) % VW), 0); clouds(c, VW, 5, 5, 40, 110, m.moon === false ? '#141437' : '#6a62b0', .55); c.translate(VW, 0); clouds(c, VW, 5, 5, 40, 110, m.moon === false ? '#141437' : '#6a62b0', .55); c.restore(); }
    const layer = (L, p) => { const k = 1 + (z - 1) * (.35 + p * .65); c.save(); c.translate(VW / 2, G); c.scale(k, k); c.translate(-VW / 2, -G); tile(c, L, o * p); c.restore(); };
    layer(C.far, .16);
  }
  /** Pluie et foudre, par-dessus la scène. */
  function weather(c, C, m, t) {
    if (m.weather !== 'rain' && m.weather !== 'storm') return;
    c.save(); c.strokeStyle = 'rgba(190,212,255,.42)'; c.lineWidth = 1.3; c.beginPath();
    for (const d of C.drops) { const y = ((d[1] + t * 1.5 * d[2]) % 1) * 400 - 20, x = ((d[0] * 760 - y * .22 + 900) % 760) - 60; c.moveTo(x, y); c.lineTo(x - 5 * d[2], y + 19 * d[2]); } c.stroke();
    c.strokeStyle = 'rgba(200,220,255,.4)'; for (let i = 0; i < 12; i++) { const k = (t * 2.4 + i * .37) % 1; c.beginPath(); c.ellipse((i * 131 + Math.floor(t * 2.4 + i * .37) * 57) % VW, 296 + (i * 17 % 50), k * 9, k * 2.6, 0, 0, TAU); c.globalAlpha = 1 - k; c.stroke(); }
    c.restore();
  }
  window.CFCity = { build, draw, weather };
})();
