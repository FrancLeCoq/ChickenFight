/* ══════════════════════════════════════════════════════════════
   CFRig — trait, matière et squelette
   ---------------------------------------------------------------
   Création originale. Aucun sprite : chaque combattant est un
   squelette dont les membres sont peints à la volée. On décrit une
   pose par la position des mains et des pieds ; la cinématique
   inverse en déduit coudes et genoux. Les mêmes poses servent donc
   à un rat comme à un éléphant, et tout reste net à toute échelle.

   Repère : (0,0) = sol sous le combattant, x vers l'avant, y vers le
   bas (le corps est en y négatif). Tout est dessiné tourné à droite.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const TAU = Math.PI * 2, INK = '#1b1022';
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ── Couleurs ───────────────────────────────────────────────────
  const mixCache = new Map();
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  /** Mélange deux couleurs #rrggbb (k = part de la seconde). */
  function mix(a, b, k) {
    const key = a + b + k; let r = mixCache.get(key);
    if (!r) {
      const x = rgb(a), y = rgb(b);
      r = '#' + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, '0')).join('');
      mixCache.set(key, r);
    }
    return r;
  }
  const lit = (c, k = .3) => mix(c, '#fff3d6', k);      // côté lumière, chaud
  const dim = (c, k = .4) => mix(c, '#1a0b33', k);      // côté ombre, violacé

  function lin(c, x0, y0, x1, y1, a, b, m) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, a); if (m) g.addColorStop(.5, m); g.addColorStop(1, b); return g;
  }
  function ball(c, x, y, r, col) {
    const g = c.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r * 1.15);
    g.addColorStop(0, lit(col, .38)); g.addColorStop(.5, col); g.addColorStop(1, dim(col, .42)); return g;
  }

  // ── Trait ──────────────────────────────────────────────────────
  /** Encre puis remplit le chemin courant. */
  function pen(c, fill, lw = 2.4) {
    if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
    c.fillStyle = fill; c.fill();
  }
  function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); }
  function poly(c, p) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }
  /** Courbe fermée passant par des points (lissage par milieux). */
  function smooth(c, p) {
    const n = p.length / 2; c.beginPath();
    c.moveTo((p[0] + p[2 * n - 2]) / 2, (p[1] + p[2 * n - 1]) / 2);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      c.quadraticCurveTo(p[2 * i], p[2 * i + 1], (p[2 * i] + p[2 * j]) / 2, (p[2 * i + 1] + p[2 * j + 1]) / 2);
    }
    c.closePath();
  }
  function line(c, pts, col, w) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
  }

  function capsule(c, x1, y1, x2, y2, r1, r2, bulge = 0) {
    const a = Math.atan2(y2 - y1, x2 - x1), px = -Math.sin(a), py = Math.cos(a);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, rm = (r1 + r2) / 2 * (1 + bulge);
    c.beginPath();
    c.arc(x1, y1, r1, a + Math.PI / 2, a + Math.PI * 1.5);
    c.quadraticCurveTo(mx - px * rm, my - py * rm, x2 - px * r2, y2 - py * r2);
    c.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2);
    c.quadraticCurveTo(mx + px * rm, my + py * rm, x1 + px * r1, y1 + py * r1);
    c.closePath();
  }
  function tube(c, x1, y1, x2, y2, r, col) {
    const a = Math.atan2(y2 - y1, x2 - x1); let px = -Math.sin(a), py = Math.cos(a);
    if (py > 0 || (py === 0 && px > 0)) { px = -px; py = -py; }
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return lin(c, mx + px * r, my + py * r, mx - px * r, my - py * r, lit(col, .28), dim(col, .42), col);
  }
  /** Membre en deux segments, encré d'un seul contour (pas de trait au pli). */
  function limb(c, a, b, d, r, col, col2 = col, lw = 2.4) {
    c.strokeStyle = INK; c.lineWidth = lw * 2 - 1.4; c.lineJoin = 'round';
    capsule(c, a.x, a.y, b.x, b.y, r[0], r[1], .22); c.stroke();
    capsule(c, b.x, b.y, d.x, d.y, r[1], r[2], .15); c.stroke();
    capsule(c, a.x, a.y, b.x, b.y, r[0], r[1], .22); c.fillStyle = tube(c, a.x, a.y, b.x, b.y, r[0], col); c.fill();
    capsule(c, b.x, b.y, d.x, d.y, r[1], r[2], .15); c.fillStyle = tube(c, b.x, b.y, d.x, d.y, r[1], col2); c.fill();
  }

  /** Une plume : base, direction, longueur, largeur. */
  function feather(c, x, y, a, len, w, col, tip, lw = 1.7) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(len * .25, -w, len * .8, -w * .95, len, w * .1);
    c.bezierCurveTo(len * .75, w * .85, len * .25, w * .7, 0, 0); c.closePath();
    pen(c, lin(c, 0, 0, len, 0, lit(col, .12), tip || dim(col, .35)), lw);
    line(c, [len * .08, 0, len * .82, 0], 'rgba(27,16,34,.35)', .9);
    c.restore();
  }
  /** Touffe de poils : dents de scie le long d'un arc. */
  function tuft(c, x, y, a, r, n, len, col) {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = a + (i / n - .5) * 1.9;
      const u = t + .95 / n;
      c.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r);
      if (i < n) c.lineTo(x + Math.cos(u) * (r + len), y + Math.sin(u) * (r + len));
    }
    c.lineTo(x, y); c.closePath(); pen(c, col, 1.8);
  }

  // ── Poses ──────────────────────────────────────────────────────
  // c accroupi · hx avancée du bassin · t inclinaison du buste (+ avant)
  // n cou · nx étirement du cou · h tête · a/b mains avant/arrière
  // f/g pieds avant/arrière · fa pieds solidaires du bassin (en l'air)
  // r rotation du corps · m gueule ouverte · w ailes/mains ouvertes
  // k trompe · tl queue · wp arme tenue · q écrasement
  const STANCE = {
    c: .1, hx: 0, t: .14, n: 0, nx: 1, h: 0, ax: .46, ay: .36, bx: .78, by: .04,
    fx: .36, fy: 0, gx: -.4, gy: 0, fa: 0, r: 0, m: 0, w: 0, k: 0, k2: 0, tl: 0, wp: 0, q: 1, ft: 0, gt: 0
  };
  const KEYS = Object.keys(STANCE);
  const P = o => Object.assign({}, STANCE, o);
  function blend(out, a, b, k) { for (const i of KEYS) out[i] = lerp(a[i], b[i], k); return out; }

  /** Cinématique inverse à deux os. dir = côté du pli. */
  function ik(ax, ay, tx, ty, l1, l2, dir) {
    let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .001;
    const max = (l1 + l2) * .995; if (d > max) { dx *= max / d; dy *= max / d; d = max; }
    const min = Math.abs(l1 - l2) + 1; if (d < min) { dx *= min / d; dy *= min / d; d = min; }
    const k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a = Math.atan2(dy, dx) + k * dir;
    return [{ x: ax + Math.cos(a) * l1, y: ay + Math.sin(a) * l1 }, { x: ax + dx, y: ay + dy }];
  }

  /** Résout le squelette d'un gabarit pour une pose. */
  function solve(s, p) {
    const L = s.leg, A = s.arm, j = {};
    const hip = j.hip = { x: p.hx * L, y: -L * .97 * (1 - p.c) - (s.hipUp || 0) };
    const st = Math.sin(p.t), ct = Math.cos(p.t);
    const ch = j.chest = { x: hip.x + st * s.torso, y: hip.y - ct * s.torso };
    j.t = p.t;
    const na = p.t * .55 + p.n + (s.neckLean || 0), nl = s.neck * p.nx;
    j.neck = { x: ch.x + Math.sin(na) * nl * .5, y: ch.y - Math.cos(na) * nl * .5 };
    j.head = { x: ch.x + Math.sin(na) * nl, y: ch.y - Math.cos(na) * nl }; j.ha = p.h + p.t * .35;
    const sw = s.shoulder || 5;
    j.sf = { x: ch.x - ct * sw * .7, y: ch.y - st * sw * .7 + 5 };
    j.sb = { x: ch.x + ct * sw, y: ch.y + st * sw + 3 };
    [j.ef, j.hf] = ik(j.sf.x, j.sf.y, j.sf.x + p.ax * A, j.sf.y + p.ay * A, A * .5, A * .5, 1);
    [j.eb, j.hb] = ik(j.sb.x, j.sb.y, j.sb.x + p.bx * A, j.sb.y + p.by * A, A * .5, A * .5, 1);
    const gy = lerp(0, hip.y + L, p.fa), kd = s.bird ? 1 : -1, hw = s.hipW || 5;
    j.lf = { x: hip.x - hw * .4, y: hip.y + 1 }; j.lb = { x: hip.x + hw * .7, y: hip.y - 1 };
    [j.kf, j.ff] = ik(j.lf.x, j.lf.y, p.fx * L + hip.x * p.fa * .9, gy - p.fy * L, L * s.thigh, L * (1.02 - s.thigh), kd);
    [j.kb, j.fb] = ik(j.lb.x, j.lb.y, p.gx * L + hip.x * p.fa * .9, gy - p.gy * L, L * s.thigh, L * (1.02 - s.thigh), kd);
    return j;
  }

  window.CFRig = { TAU, INK, lerp, clamp, mix, lit, dim, lin, ball, pen, ell, poly, smooth, line, capsule, tube, limb, feather, tuft, STANCE, KEYS, P, blend, ik, solve };
})();
