/* Poses et gestes. Chaque famille a sa manière de se battre : le coq pique et
   gifle de l'aile, le molosse mord, l'éléphant fouette de la trompe… */
(() => {
  'use strict';
  const { P, STANCE, KEYS, blend, clamp, lerp, TAU } = window.CFRig;

  const BASE = {
    bird: { c: .12, t: .2, ax: .02, ay: .7, bx: .6, by: .3, w: .12, fx: .32, gx: -.34 },
    beast: { ax: .4, ay: .44, bx: .8, by: .1 },
    elephant: { t: .06, ax: .22, ay: .72, bx: .55, by: .5, k: .1, k2: .25, fx: .42, gx: -.42, c: .08 },
    human: { t: .06, ax: .34, ay: .5, bx: .72, by: .16, wp: .1, fx: .32, gx: -.34, c: .08 },
    king: { c: .1, t: .12, ax: .3, ay: .58, bx: .5, by: .4, w: .12, fx: .3, gx: -.34, wp: .1 }
  };
  const Q = (k, o) => P(Object.assign({}, BASE[k], o));

  // Réactions et déplacements communs (surcharges par famille plus bas)
  const COMMON = {
    crouch: { c: .5, t: .42, hx: -.05, fx: .5, gx: -.42 },
    jump: { c: -.02, fa: 1, fx: .3, fy: .34, gx: -.12, gy: .5, t: .12, ax: -.35, ay: -.45, bx: .4, by: -.6, w: 1 },
    fall: { fa: 1, fx: .42, fy: .12, gx: -.34, gy: .22, w: 1, ax: -.62, ay: -.3, bx: .72, by: -.45, t: .1 },
    block: { t: -.14, hx: -.16, c: .16, n: -.12, ax: .52, ay: -.22, bx: .5, by: -.36, w: .45, gx: -.52, k: .5, k2: 1.2, wp: -.1 },
    blockLow: { c: .52, t: .1, hx: -.14, ax: .55, ay: .06, bx: .56, by: -.18, w: .45, fx: .44, gx: -.5, k2: 1.2 },
    hitHigh: { t: -.5, n: -.5, h: -.4, hx: -.28, ax: -.35, ay: .1, bx: .3, by: -.5, m: .8, w: .75, k: 1.2, k2: -.6, fx: .4, gx: -.52, c: .14 },
    hitLow: { t: .85, n: .3, h: .35, hx: -.26, c: .2, ax: .4, ay: .6, bx: .5, by: .5, m: .9, w: .3, k: -.3 },
    air: { r: -1.05, fa: 1, t: -.35, n: -.3, fx: .7, fy: .42, gx: .36, gy: .62, ax: -.3, ay: -.5, bx: .4, by: -.7, m: .7, w: 1, k: 1.4 },
    down: { r: -1.5, c: .97, fa: 1, t: -.06, n: -.12, fx: .22, fy: .06, gx: -.16, gy: .02, ax: .15, ay: .92, bx: .3, by: .88, w: .4, m: .4, k: .7, k2: -.2, tl: 1.7 },
    getup: { c: .62, t: .75, fx: .5, gx: -.3, ax: .5, ay: .85, bx: .7, by: .6 },
    win: { t: -.08, n: -.25, h: -.55, m: 1, ax: -.3, ay: -.95, bx: .55, by: -.95, w: 1, c: .04, k: 2.5, k2: .9 },
    dash: { t: .5, hx: .2, c: .22, fx: .7, gx: -.75, gy: .1, w: .5 }
  };

  // w = armement · s = impact · f = fin de geste · spin = tours · yaw = pirouettes
  const MOVES = {
    bird: {
      light: { w: { t: -.12, n: -.5, nx: .85, h: -.35, hx: -.1, ax: -.1 }, s: { t: .78, n: .55, nx: 1.85, h: .3, hx: .42, m: .45, ax: -.6, ay: .3, bx: -.3, by: .5, w: .85, fx: .62, gx: -.55 } },
      low: { w: { c: .5, t: .2, n: -.3, nx: .9 }, s: { c: .52, t: 1.1, n: .7, nx: 1.7, h: .6, hx: .34, ax: -.65, ay: -.1, bx: -.4, by: .2, w: .85, fx: .62, m: .4 } },
      heavy: { w: { t: -.35, ax: -.75, ay: -.6, bx: -.3, by: -.1, w: 1, hx: -.18, h: -.15, tl: .6 }, s: { t: .58, ax: .98, ay: -.05, bx: -.7, by: .1, w: 1, hx: .38, fx: .64, gx: -.52, m: .5 }, f: { t: .75, ax: .62, ay: .72, bx: -.7, by: .1, w: .9, hx: .42, fx: .64, gx: -.52 } },
      kick: { w: { c: .3, t: -.12, fx: .12, fy: .5, ax: -.5, ay: -.3, w: .7 }, s: { c: 0, hx: .3, t: -.6, n: .5, h: .35, fx: 1.24, fy: .95, gx: -.12, ax: -.8, ay: -.25, bx: -.1, by: -.8, w: 1, m: .4 } },
      up: { w: { c: .52, t: .55, n: .2, ax: -.3, ay: .6, w: .4 }, s: { c: -.04, t: -.1, n: -.35, nx: 1.55, h: -1, m: .6, ax: .5, ay: -.95, bx: .75, by: -.75, w: 1, fa: 1, fx: .24, fy: .18, gx: -.2, gy: .45 } },
      flip: { spin: 1, w: { c: .45, t: .3, w: .6 }, s: { c: .16, t: .2, fa: 1, fx: 1.02, fy: .62, gx: .42, gy: .8, ax: -.72, ay: -.4, bx: -.4, by: -.7, w: 1, m: .6 } },
      sweep: { yaw: 1, w: { c: .5, t: .1, w: .5, ax: -.5, ay: .1 }, s: { c: .58, t: -.4, fx: 1.3, fy: .07, gx: -.12, ax: -.85, ay: -.45, bx: .35, by: -.9, w: 1, hx: .1 } },
      charge: { w: { c: .34, t: .5, hx: -.3, n: -.2, ax: -.5, ay: .3, w: .3 }, s: { c: .24, t: 1.2, n: .3, nx: 1.6, h: .12, ax: -.95, ay: -.2, bx: -.85, by: -.5, w: 1, fx: .5, gx: -.95, gy: .4, m: .6, hx: .2 } },
      shot: { w: { ax: -.7, ay: -.35, t: -.25, w: 1 }, s: { ax: 1, ay: -.12, bx: -.5, by: .3, t: .42, w: 1, hx: .24, fx: .55, m: .5 } },
      lay: { yaw: .5, w: { c: .3, t: .5 }, s: { c: .42, t: 1, n: -.5, h: -.4, tl: 1.2, m: .8, w: .7, ax: -.4, ay: .1, bx: .5, by: .1 }, hold: 1 },
      airLight: { w: { fa: 1, fx: .3, fy: .4, gx: -.2, gy: .5, n: -.4, w: 1 }, s: { fa: 1, fx: -.1, fy: .5, gx: -.4, gy: .6, t: 1, n: .6, nx: 1.7, h: .6, ax: -.8, ay: -.6, bx: -.5, by: -.8, w: 1, m: .4 } },
      airHeavy: { w: { fa: 1, fx: .2, fy: .5, gx: -.2, gy: .6, ax: -.4, ay: -.95, bx: 0, by: -1, w: 1, t: -.3 }, s: { fa: 1, fx: -.1, fy: .5, gx: -.4, gy: .55, t: .75, ax: .85, ay: .55, bx: .95, by: .3, w: 1, m: .6 } },
      airKick: { w: { fa: 1, fx: .4, fy: .75, gx: .1, gy: .6, w: 1, t: -.2 }, s: { fa: 1, t: -.42, n: .3, h: .25, fx: 1.12, fy: .28, gx: .3, gy: .7, ax: -.82, ay: -.5, bx: -.1, by: -.95, w: 1 } },
      super: { w: { c: .3, t: -.4, n: -.5, h: -.5, ax: -.7, ay: .2, bx: -.4, by: .3, w: .8 }, s: { c: .02, t: .1, n: -.1, nx: 1.45, h: -.5, m: 1, ax: -.5, ay: -.85, bx: .8, by: -.75, w: 1, fx: .45, gx: -.5, tl: .9 } }
    },
    beast: {
      light: { w: { ax: .05, ay: .3, t: -.06, hx: -.06 }, s: { ax: 1.1, ay: 0, bx: .3, by: .32, t: .42, hx: .32, w: .6, fx: .62, gx: -.52, m: .25 } },
      low: { w: { c: .5, ax: 0, ay: .4, t: .3 }, s: { c: .54, ax: 1.08, ay: .32, bx: .3, by: .3, t: .62, hx: .28, w: .6, fx: .66 } },
      heavy: { w: { ax: -.72, ay: -.7, t: -.4, hx: -.2, m: .5, w: 1, bx: .6, by: .2 }, s: { ax: 1.05, ay: .1, t: .62, hx: .42, w: 1, m: .9, bx: -.3, by: .5, fx: .68, gx: -.55 }, f: { ax: .62, ay: .85, t: .85, hx: .44, w: 1, m: .7, bx: -.4, by: .5, fx: .68, gx: -.55 } },
      kick: { w: { c: .12, t: -.05, fx: .2, fy: .62, ax: .2, ay: .3 }, s: { c: 0, t: -.5, hx: .26, fx: 1.24, fy: .98, gx: -.1, ax: -.35, ay: .55, bx: .3, by: .25, n: .4, h: .25, m: .3 } },
      up: { w: { c: .52, t: .5, ax: .1, ay: .9 }, s: { c: -.02, t: -.12, ax: .5, ay: -1.1, bx: .1, by: .6, n: -.2, h: -.5, fa: 1, fx: .25, fy: .1, gx: -.2, gy: .4, m: .6, w: .7 } },
      flip: { spin: 1, w: { c: .45, t: .3 }, s: { c: .2, fa: 1, fx: 1, fy: .6, gx: .5, gy: .85, ax: -.2, ay: -.9, bx: .3, by: -.9, w: .8, m: .6 } },
      sweep: { yaw: 1, w: { c: .5, t: .2 }, s: { c: .6, t: -.35, fx: 1.3, fy: .05, gx: -.12, ax: -.75, ay: .55, bx: .3, by: .2, hx: .1, tl: .8 } },
      charge: { w: { c: .4, t: .6, hx: -.28, ax: -.2, ay: .5 }, s: { c: .3, t: 1, n: .1, h: -.2, ax: 1.05, ay: -.1, bx: .95, by: -.25, w: 1, fx: .5, gx: -.95, gy: .4, m: 1, hx: .25 } },
      shot: { w: { ax: -.6, ay: -.65, t: -.35, m: .2 }, s: { ax: 1.05, ay: -.1, bx: -.3, by: .4, t: .5, hx: .3, fx: .6, m: .8 } },
      airLight: { w: { fa: 1, fy: .4, gy: .5, ax: -.1, ay: -.3 }, s: { fa: 1, fx: .1, fy: .4, gx: -.3, gy: .55, t: .6, ax: 1, ay: .35, w: .8 } },
      airHeavy: { w: { fa: 1, fy: .5, gy: .6, ax: -.3, ay: -1, bx: 0, by: -1, t: -.35 }, s: { fa: 1, fx: 0, fy: .5, gx: -.3, gy: .6, t: .8, ax: .85, ay: .6, bx: .95, by: .4, w: 1, m: .8 } },
      airKick: { w: { fa: 1, fy: .8, gy: .5 }, s: { fa: 1, t: -.35, fx: 1.15, fy: .26, gx: .25, gy: .65, ax: -.4, ay: .3, bx: .4, by: -.4 } },
      super: { w: { c: .4, t: .4, ax: -.4, ay: .5, bx: -.1, by: .5 }, s: { c: .06, t: -.15, h: -.4, m: 1, ax: -.45, ay: -.75, bx: .85, by: -.7, w: 1, fx: .5, gx: -.55 } }
    }
  };
  const D = (base, o) => Object.assign({}, base, o);
  MOVES.king = D(MOVES.bird, {
    light: { w: { ax: -.2, ay: .4, wp: .6, t: -.08 }, s: { ax: 1.08, ay: .02, wp: .78, t: .42, hx: .32, fx: .62, gx: -.5, bx: -.2, by: .5 } },
    heavy: { w: { ax: -.6, ay: -.85, wp: -.2, t: -.35, w: .8, hx: -.15 }, s: { ax: 1, ay: .12, wp: 1.2, t: .6, w: .8, hx: .4, fx: .65, gx: -.52, m: .6 }, f: { ax: .7, ay: .8, wp: 1.4, t: .8, w: .8, hx: .42, fx: .65, gx: -.52 } },
    shot: { w: { ax: -.5, ay: -.6, wp: 0, t: -.2 }, s: { ax: .95, ay: -.4, wp: .9, t: .3, hx: .2, m: .7 } }
  });
  MOVES.dog = D(MOVES.beast, {
    heavy: { w: { t: -.3, n: -.4, nx: .9, hx: -.25, m: .9, h: -.3, ax: 0, ay: .4 }, s: { t: .9, n: .55, nx: 2.1, h: -.25, m: .15, hx: .5, ax: -.5, ay: .5, bx: -.3, by: .6, fx: .7, gx: -.62 } },
    charge: { w: { c: .42, t: .7, hx: -.3 }, s: { c: .34, t: 1.25, n: .4, nx: 1.7, h: .2, ax: -.6, ay: .4, bx: -.5, by: .5, fx: .6, gx: -1, gy: .4, m: .2, hx: .2 } },
    shot: { w: { t: -.3, n: -.4, m: .1, ax: 0, ay: .5 }, s: { t: .5, n: .4, nx: 1.6, m: 1, h: -.1, hx: .25, ax: -.4, ay: .5, bx: -.2, by: .5 }, hold: 1 }
  });
  MOVES.ape = D(MOVES.beast, {
    heavy: { w: { ax: -.2, ay: -1, bx: .1, by: -1.05, t: -.35, hx: -.15, m: .7 }, s: { ax: .8, ay: .62, bx: .9, by: .55, t: .92, hx: .38, fx: .62, gx: -.55, m: 1 } },
    sweep: { yaw: 2, w: { c: .5, t: .2 }, s: { c: .56, t: -.3, fx: 1.28, fy: .06, gx: -.12, ax: -.95, ay: .1, bx: .95, by: -.1, hx: .1, tl: .8 } }
  });
  MOVES.elephant = D(MOVES.beast, {
    light: { w: { k: .3, k2: 1.6, t: -.06 }, s: { k: 1.42, k2: -.42, t: .26, hx: .26, fx: .6, gx: -.5, m: .3 } },
    low: { w: { c: .4, k: 0, k2: 1.4 }, s: { c: .42, k: .85, k2: -.42, t: .42, hx: .24, fx: .6 } },
    heavy: { w: { k: 3.1, k2: .5, t: -.35, hx: -.16, m: .9, h: -.25 }, s: { k: 1, k2: -.4, t: .55, hx: .36, fx: .64, gx: -.52, m: .5, h: .25 }, f: { k: .3, k2: -.4, t: .65, hx: .36, fx: .64, gx: -.52, h: .3 } },
    kick: { w: { fx: .55, fy: .95, t: -.3, m: .8, k: 1.6, k2: .8 }, s: { fx: .82, fy: 0, t: .4, c: .24, hx: .28, m: .6, k: .2 } },
    up: { w: { c: .4, t: .5, k: -.2, k2: 1.4 }, s: { c: 0, t: -.12, h: -.35, k: 3, k2: -.1, m: .8, hx: .2, fx: .55 } },
    charge: { w: { c: .32, t: .5, hx: -.25, k: 1.8, k2: 1.4, m: .8 }, s: { c: .22, t: .78, h: .12, k: 2.2, k2: 1.9, m: .6, fx: .6, gx: -.8, gy: .3, ax: -.3, ay: .6, hx: .2 } },
    shot: { w: { k: .1, k2: 1.8, t: -.12 }, s: { k: 1.55, k2: -.42, t: .2, hx: .16, m: .2 }, hold: 1 },
    super: { w: { c: .4, t: .3, k: .2, k2: 1.5 }, s: { c: .02, t: -.3, h: -.3, m: 1, k: 3, k2: .6, ax: -.4, ay: -.7, bx: .8, by: -.6, fx: .5, gx: -.5 } }
  });
  MOVES.human = D(MOVES.beast, {
    light: { w: { bx: .1, by: .3, t: -.05 }, s: { bx: 1.1, by: -.02, t: .38, hx: .3, fx: .6, gx: -.5, ax: .1, ay: .55 } },
    heavy: { w: { ax: -.65, ay: -.8, wp: -.5, t: -.4, hx: -.2, m: .5 }, s: { ax: 1.02, ay: .02, wp: 1.15, t: .58, hx: .4, fx: .66, gx: -.55, m: .8, bx: -.3, by: .5 }, f: { ax: .6, ay: .8, wp: 1.4, t: .8, hx: .42, fx: .66, gx: -.55, bx: -.4, by: .5 } },
    up: { w: { c: .5, t: .5, ax: 0, ay: .95, wp: 1.2 }, s: { c: 0, t: -.12, ax: .6, ay: -1.02, wp: .9, bx: 0, by: .6, h: -.35, m: .6, fx: .5, hx: .15 } },
    charge: { w: { c: .38, t: .5, hx: -.28, ax: 0, ay: .4 }, s: { c: .28, t: .95, ax: 1, ay: -.05, wp: 1, bx: .8, by: .2, fx: .5, gx: -.9, gy: .35, m: .9, hx: .25 } },
    shot: { w: { bx: -.4, by: -.7, t: -.3 }, s: { bx: 1.05, by: -.1, t: .45, hx: .28, fx: .6, m: .7, ax: -.2, ay: .5 } }
  });

  // Compile : toutes les poses deviennent complètes, prêtes à interpoler.
  const FAM = { bird: 'bird', king: 'king', beast: 'beast', dog: 'beast', ape: 'beast', elephant: 'elephant', human: 'human' };
  const LIB = {};
  for (const f in FAM) {
    const b = FAM[f], o = { stance: Q(b, {}), m: {} };
    for (const k in COMMON) o[k] = Q(b, COMMON[k]);
    if (b === 'human' || b === 'king') { o.block.wp = -.3; o.win.wp = .4; }
    for (const k in MOVES[f]) { const a = MOVES[f][k]; o.m[k] = { w: Q(b, a.w), s: Q(b, a.s), f: Q(b, a.f || a.s), spin: a.spin || 0, yaw: a.yaw || 0, hold: a.hold }; }
    LIB[f] = o;
  }

  const e3 = k => 1 - Math.pow(1 - k, 3), i3 = k => k * k * k, ss = k => k * k * (3 - 2 * k);
  /** Pose d'attaque à l'instant t (en images). */
  function attack(out, fam, name, t, su, ac, re) {
    const L = LIB[fam], a = L.m[name] || L.m.light, S0 = L.stance;
    if (t < su) { const k = t / su; k < .62 ? blend(out, S0, a.w, e3(k / .62)) : blend(out, a.w, a.s, i3((k - .62) / .38)); }
    else if (t < su + ac) blend(out, a.s, a.f, e3((t - su) / ac));
    else blend(out, a.f, S0, ss(clamp((t - su - ac) / re, 0, 1)));
    const p = clamp((t - su * .45) / (su * .55 + ac + re * .25), 0, 1);
    if (a.spin) out.r = ss(p) * TAU * a.spin;
    out.yaw = 1;
    if (a.yaw) out.yaw = a.yaw % 1 ? (p > .15 && p < .9 ? -1 : 1) : Math.cos(ss(p) * TAU * a.yaw);
    return out;
  }
  /** Attente, marche… : poses calculées, jamais deux fois identiques. */
  function idle(out, fam, time, mood = 1) {
    Object.assign(out, LIB[fam].stance); const s = Math.sin(time * 4.2), s2 = Math.sin(time * 4.2 + .9), b = fam === 'elephant' ? .6 : 1;
    out.c += (.045 + s * .035) * b * mood; out.t += s2 * .03; out.ay += s2 * .05; out.by += s * .06; out.h += Math.sin(time * 2.1) * .03; out.tl = s2 * .3; out.yaw = 1;
    if (fam === 'bird' || fam === 'king') out.n += Math.sin(time * 2.1) * .06;
    out.k += Math.sin(time * 1.7) * .12; return out;
  }
  function walk(out, fam, ph, dir) {
    Object.assign(out, LIB[fam].stance); const a = ph * TAU, q = p => { const x = Math.cos(p), l = Math.max(0, Math.sin(p)); return [x * .52, l * .26]; };
    const [x1, y1] = q(a * dir), [x2, y2] = q(a * dir + Math.PI);
    out.fx = x1; out.fy = y1; out.gx = x2; out.gy = y2; out.ft = -y1 * .9; out.gt = -y2 * .9;
    out.c += .02 + Math.abs(Math.sin(a)) * .05; out.t += dir > 0 ? .13 : -.06; out.ax += Math.cos(a) * .1; out.bx -= Math.cos(a) * .12; out.yaw = 1;
    if (fam === 'bird' || fam === 'king') { out.n += Math.sin(a * 2) * .16; out.nx = 1 + Math.sin(a * 2) * .1; }
    out.tl = Math.sin(a * 2) * .3; return out;
  }
  window.CFAnim = { LIB, attack, idle, walk, e3, i3, ss };
})();
