/* ══════════════════════════════════════════════════════════════
   ChickenArena — moteur de combat temps réel (création originale)
   ---------------------------------------------------------------
   Pas fixe à 60 images/s. Un combattant est une petite machine à
   états ; ses coups sont décrits dans fighters.js, ses gestes dans
   art/anim.js. Le sol est à y = 0, la hauteur est négative.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const { clamp, lerp, blend, P, STANCE, KEYS, TAU, INK } = window.CFRig;
  const A = window.CFAnim, FX = window.CFFX, ST = window.CFStages, FT = window.CFFighters, F = FT.F, SND = window.CFSound;
  const { G, H, VW, WORLD } = ST, DT = 1000 / 60, GRAV = .62;
  const tl = s => window.CFText ? window.CFText(s) : s;
  const rnd = (a, b) => a + Math.random() * (b - a);

  let cv, ctx, res = 1.5, opts = null, mode = 'duel', running = false, paused = false, raf = 0, last = 0, acc = 0, faults = 0;
  let fs = [], proj = [], round = null, cam = null, time = 0, frameNo = 0, stop = 0, slow = 1, slowT = 0, shake = 0, white = 0, whiteCol = '#fff', cine = null, finName = null, say = [], notes = [], street = null, stage = null, portraits = {}, vs = null, view = null;
  let keys = {}, latch = {}; const touch = {};
  const NAMES = { up: 'UPPERCUT !', flip: 'SAUT PÉRILLEUX !', sweep: 'PIROUETTE !', charge: 'CHARGE !', airKick: 'COUP PLONGEANT !', lay: 'ŒUF EXPLOSIF !' };
  const SHOTS = { plume: 'RAFALE DE PLUMES !', carte: 'CARTES TRANCHANTES !', boulet: 'BOULET DE CANON !', couronne: 'COURONNE BOOMERANG !', feu: 'BOULE DE FEU !', poils: 'BOULE DE POILS !', ouaf: 'OUAF !', banane: 'BANANE BOOMERANG !', eau: 'JET D’EAU !', couteau: 'COUTEAU VOLANT !', orbe: 'ORBE ROYAL !', carotte: 'CAROTTES !', dentier: 'DENTIER VOLANT !', onde: 'SABOT TELLURIQUE !' };
  const SUPN = { cocorico: 'COCORICO FATAL !', cartes: 'MAIN GAGNANTE !', bordee: 'BORDÉE ROYALE !', decret: 'DÉCRET ROYAL !', phenix: 'ENVOL DU PHÉNIX !', griffes: 'NEUF VIES !', meute: 'LA MEUTE !', tornade: 'TORNADE SIMIESQUE !', seisme: 'SÉISME !', flambee: 'FLAMBÉE !', carottes: 'PLUIE DE CAROTTES !', maree: 'RAZ-DE-MARÉE !', encierro: 'ENCIERRO !' };

  // ── Création ───────────────────────────────────────────────────
  function make(id, side, o = {}) {
    const f = F[id];
    return { f, id, side, x: o.x ?? (side ? 610 : 390), y: 0, vx: 0, vy: 0, face: side ? -1 : 1, st: 'idle', t: 0, mv: null, hit: null, hp: o.hp || f.hp, max: o.hp || f.hp, ghost: o.hp || f.hp, pow: f.pow * (o.pow || 1), def: o.def || 1, lvl: o.ai || 0, meter: 0, pose: P(A.LIB[f.fam].stance), tgt: P({}), sway: 0, sv: 0, flash: 0, inv: 0, combo: 0, comboT: 0, stun: 0, jug: 0, block: 0, crouch: 0, buf: null, bufT: 0, q: [], chain: '', chainT: -99, dirs: [], ph: 0, size: o.size || 1, ai: { t: 0, dir: '', cmd: '', guard: 0 }, blink: 0, ghosts: [], tip: null, trail: [], name: o.name || f.name, giant: !!f.giant, w: f.w * f.scale * (o.size || 1), h: f.h * (o.size || 1), regen: 0 };
  }
  const set = (f, s) => { f.st = s; f.t = 0; };
  const ground = f => f.y >= 0;
  const FREE = { idle: 1, walk: 1, crouch: 1, block: 1 };
  const foe = f => { let b = null, d = 1e9; for (const o of fs) if (o.side !== f.side && o.st !== 'ko') { const e = Math.abs(o.x - f.x); if (e < d) { d = e; b = o; } } return b; };

  // ── Commandes ──────────────────────────────────────────────────
  const MAP = { ArrowLeft: 'left', KeyA: 'left', KeyQ: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', KeyZ: 'up', ArrowDown: 'down', KeyS: 'down', KeyJ: 'light', KeyU: 'light', KeyK: 'heavy', KeyI: 'heavy', KeyL: 'kick', KeyO: 'kick', Space: 'super', Enter: 'super' };
  const ATK = ['light', 'heavy', 'kick', 'super'], LET = { light: 'L', heavy: 'H', kick: 'K' }, COMBOS = FT.COMBOS;
  const bySeq = s => COMBOS.find(c => c.seq === s), isStart = s => COMBOS.some(c => c.seq && c.seq !== s && c.seq.startsWith(s));
  const human = f => f.side === 0 && !f.auto, emit = (type, id) => { if (opts.onEvent) opts.onEvent(type, id); };
  const training = () => mode === 'tutorial', CHAIN = 62;   // une seconde pour poursuivre
  function onKey(e, d) { const k = MAP[e.code]; if (!k || !running) return; e.preventDefault(); if (d && !keys[k]) latch[k] = true; keys[k] = d; }
  function readInput() { const i = {}; for (const k of ['left', 'right', 'up', 'down', ...ATK]) i[k] = !!(keys[k] || touch[k] || latch[k]); latch = {}; return i; }
  function clearInput() { keys = {}; latch = {}; for (const k in touch) delete touch[k]; }

  /** Traduit une saisie en intention de coup. */
  function intent(f, inp, btn) {
    const fwd = f.face > 0 ? inp.right : inp.left, back = f.face > 0 ? inp.left : inp.right;
    if (btn === 'super') return 'super';
    const d = f.dirs, now = frameNo;      // ↓ puis → puis bouton : l'œuf
    if (f.f.bird && (d.some(q => q.d === 'd' && now - q.t < 20)) && fwd && d.length && d[d.length - 1].d === 'f' && now - d[d.length - 1].t < 12) return 'lay';
    if (btn === 'light') { const e = foe(f), far = !e || Math.abs(e.x - f.x) > 150; return inp.up ? 'up' : inp.down ? 'low' : (fwd || back) && (far || !human(f)) && !(f.chain && now - f.chainT < CHAIN) ? 'charge' : 'light'; }
    if (btn === 'heavy') return inp.up ? 'flip' : inp.down ? 'shot' : 'heavy';
    return inp.down ? 'sweep' : inp.up ? 'flip' : 'kick';
  }
  const AIR = { light: 'airLight', low: 'airLight', charge: 'airLight', up: 'up', heavy: 'airHeavy', shot: 'airHeavy', flip: 'flip', kick: 'airKick', sweep: 'airKick', lay: 'airLight' };
  const LAY = Object.assign({}, F.francis.moves.shot, { id: 'lay', su: 14, ac: 6, re: 20, proj: 'oeuf', count: 1, name: 'lay', mt: 8 });
  /** Appui du joueur : duo, touche dirigée, ou maillon d'un enchaînement. */
  function press(f, inp, b) {
    const l = LET[b], p = f.lastP; f.lastP = { l, t: frameNo };
    if (p && p.l !== l && frameNo - p.t <= 5 && f.chain.length + f.q.length < 2) { const c = COMBOS.find(c => c.duo && c.duo.includes(p.l) && c.duo.includes(l)); if (c) { if (f.meter >= c.cost) { f.q = []; f.chain = ''; f.buf = c.id; f.bufT = 16; f.force = 1; f.lastP = null; return; } note(f, tl('JAUGE TROP BASSE')); } }
    const id = intent(f, inp, b);
    if (id === 'light' || id === 'heavy' || id === 'kick') { f.q.push({ l, id, t: frameNo }); if (f.q.length > 3) f.q.shift(); } else { f.q = []; f.chain = ''; f.buf = id; f.bufT = 10; }
  }
  const canLink = f => f.st === 'atk' && f.mv && !f.mv.script && !SPECIAL[f.mv.id] && !f.mv.air && (f.touched ? f.t > f.touched + 2 : f.t >= f.mv.su + f.mv.ac);
  /** Les appuis en attente sont joués dès que le corps le permet : on peut taper vite, ou lentement. */
  function pump(f) {
    while (f.q.length && frameNo - f.q[0].t > 40) f.q.shift(); if (f.buf || !f.q.length) return; const air = !ground(f); if (!(FREE[f.st] || canLink(f) || air && f.st === 'air')) return;
    const q = f.q.shift(); f.buf = q.id; f.bufT = 5; f.link = 1; if (air) return;
    const s = (frameNo - f.chainT < CHAIN ? f.chain : '') + q.l, c = bySeq(s); f.chainT = frameNo; if (c) { f.buf = c.id; f.chain = ''; f.shown = { s, t: frameNo }; } else f.chain = isStart(s) ? s : isStart(q.l) ? q.l : '';
  }

  // ── Coups extraordinaires ──────────────────────────────────────
  const near = (f, x0, x1, dmg, o) => { let ok = false; for (const e of fs) if (e.side !== f.side && e.st !== 'ko') { const d = (e.x - f.x) * f.face; if (d > x0 - e.w && d < x1 + e.w && Math.abs(e.y - f.y) < 190 && strike(f, e, Object.assign({ dmg, stun: 22, kb: 1, lift: 0, lvl: 'm', mt: .5, scr: 1, id: f.mv && f.mv.id }, o))) ok = true; } return ok; };
  /** Signature de la forme du coq : plumes, cartes, canon, foudre ou feu. */
  function flourish(f, x, y) { const s = f.sup0; if (s === 'decret') { FX.bolt(x, -20, G, f.f.col); SND.play('zap'); } else if (s === 'phenix') { FX.boom(x, y, 90, '#ff7a1e'); FX.ember(x, y, '#ffb03a', 10); SND.play('fire'); } else if (s === 'bordee') { FX.boom(x, y, 80); SND.play('boom'); } else FX.burst(f.f.fx, x, y, 16, f.face, 1.7); FX.add({ k: 'ring', x, y, s: 24, e: 210, col: f.f.col, w: 18, life: 22 }); }
  function climax(f, id, hit, x = f.x + 60 * f.face, y = G + f.y - f.h * .5) { shake = Math.max(shake, 14); flourish(f, x, y); if (!hit) return; white = Math.max(white, .32); whiteCol = f.f.col; cam.z = Math.min(1.55, cam.z + .14); if (slowT <= 0) { slow = .4; slowT = 13; } if (human(f)) emit('combo', id); }
  const FIN = { big: 1, fin: 1 };
  const C = {
    mitraille: { len: 46, run(f, t) { if (t < 28) { const e = foe(f); if (e && Math.abs(e.x - f.x) > e.w + f.w + 12) f.vx = 5 * f.face; if (t % 4 === 0) { near(f, -10, 106, 3.6, { kb: .5 }); FX.slash(f.x + (58 + rnd(0, 30)) * f.face, G - f.h * .62 + rnd(-24, 18), rnd(-.5, .5), 52, f.f.col); SND.play('whoosh'); } } if (t === 33) climax(f, 'mitraille', near(f, -10, 126, 12, { ...FIN, kb: 12, lift: 6 })); } },
    ouragan: { len: 50, run(f, t) { if (t > 3 && t < 36) { f.vx = 4.6 * f.face; if (!f.blk) f.inv = Math.max(f.inv, 2); if (t % 6 === 0) { near(f, -54, 88, 4, { kb: 1.8 }); ghost(f); FX.dust(f.x, G, 3, stage.dust); SND.play('whoosh'); FX.add({ k: 'ring', x: f.x, y: G - f.h * .45, s: 40, e: 100, col: f.f.col, w: 9, life: 11 }); } } if (t === 37) climax(f, 'ouragan', near(f, -60, 116, 14, { ...FIN, kb: 7, lift: 11.5 })); } },
    fusee: { len: 44, run(f, t) { if (t === 7) { f.fh = near(f, -14, 104, 9, { ...FIN, lift: 13, kb: 1.2 }); f.vy = -13; f.y = -1; f.inv = 14; FX.dust(f.x, G, 12, stage.dust); SND.play('big'); } if (t > 7 && t < 26) { FX.ember(f.x, G + f.y - 8, f.f.col, 3); if (t % 4 === 0) ghost(f); } if (t === 21) climax(f, 'fusee', near(f, -40, 116, 12, { ...FIN, lift: 4, kb: 10 }) || f.fh); } },
    meteore: { len: 90, run(f, t) { const e = foe(f); if (t === 2) { f.vy = -14.5; f.y = -1; f.vx = 0; f.inv = 24; f.land = 0; SND.play('jump'); FX.dust(f.x, G, 10, stage.dust); } if (t > 2 && t < 22 && e) f.x += clamp(e.x - f.x, -7, 7) * .5; if (t === 22) { f.vy = 19; SND.play('whoosh'); } if (t > 21 && !f.land) { ghost(f); FX.ember(f.x, G + f.y - 30, f.f.col, 5); } if (t > 22 && !f.land && ground(f)) { f.land = t; f.vx = 0; FX.boom(f.x, G - 16, 120, f.f.col); FX.shock(f.x, G, 240, f.f.col, 1.6); FX.rocks(f.x, G, 14); SND.play('boom'); shake = 22; climax(f, 'meteore', near(f, -140, 140, 20, { ...FIN, lift: 9.5, kb: 7 }), f.x, G - 30); } if (f.land && t > f.land + (f.blk ? 36 : 17)) f.t = 200; } },
    belier: { len: 50, run(f, t) { if (t > 9 && t < 32 && !f.hitB) { f.vx = 14.5 * f.face; if (t % 2) { ghost(f); FX.dust(f.x - 24 * f.face, G, 1, stage.dust, -f.face); } if (near(f, 0, 74, 19, { ...FIN, kb: 14, lift: 6, splash: 1 })) { f.hitB = 1; f.vx *= .2; climax(f, 'belier', true); SND.play('boom'); } } } },
    fantome: { len: 54, run(f, t) {
      const e = foe(f), lim = limits(), go = (s, up) => { if (e && Math.abs(e.x - f.x) < 330) { f.x = clamp(e.x + s * (e.w + f.w + 12), lim[0], lim[1]); f.face = -s; } f.y = up ? Math.min(-1, e ? e.y : 0) : 0; f.vy = 0; f.vx = 0; f.hidden = 0; };
      if (t === 1) f.d0 = f.face; if (t < 38) f.inv = Math.max(f.inv, 2);
      if (t === 4) { ghost(f); f.hidden = 1; FX.burst(f.f.fx, f.x, G - f.h * .5, 14, 0, 1.4); FX.add({ k: 'ring', x: f.x, y: G - f.h * .5, s: 90, e: 8, col: f.f.col, w: 10, life: 14 }); SND.play('whoosh'); }
      if (t >= 11 && t <= 29 && (t - 11) % 6 === 0) { const i = (t - 11) / 6; ghost(f); go(i & 1 ? f.d0 : -f.d0); near(f, -30, 120, 4.4, { kb: .3 }); FX.slash(f.x + 46 * f.face, G - f.h * (.4 + .12 * i), rnd(-.9, .9), 78, f.f.col, 1.3); FX.burst(f.f.fx, f.x, G - f.h * .5, 4, 0, .8); SND.play('slash'); if (f.blk) f.t = 40; }
      if (t > 11 && t < 36 && (t - 11) % 6 === 4) { ghost(f); f.hidden = 1; }
      if (t === 37) { go(f.d0); climax(f, 'fantome', near(f, -30, 130, 14, { ...FIN, kb: 11, lift: 8.5 })); } if (t > 37) f.hidden = 0;
    } },
    omelette: { len: 38, run(f, t) { if (t === 11) { for (let i = 0; i < 3; i++) shoot(f, 'oeuf', { vy: -3.6 - i * 1.5, vx: 5.6 + i * 2.1, dmg: 11 }); SND.play('gun'); FX.burst(f.f.fx, f.x, G + f.y - 60, 8, f.face); emit('combo', 'omelette'); } } },
    nova: { len: 36, run(f, t) { f.inv = Math.max(f.inv, t < 24 ? 3 : 0); if (t < 6) FX.ember(f.x, G + f.y - f.h * .5, f.f.col, 4); if (t === 7) { SND.play('boom'); FX.boom(f.x, G + f.y - f.h * .5, 130, f.f.col); FX.shock(f.x, G, 230, f.f.col, 1.5); proj = proj.filter(p => p.side === f.side); climax(f, 'nova', near(f, -160, 160, 13, { ...FIN, kb: 13, lift: 8 }), f.x); } } }
  };
  for (const id in C) Object.assign(C[id], COMBOS.find(c => c.id === id), { script: 1, su: 99, ac: 0, re: 0, mt: 0 });

  const SPECIAL = { up: 1, flip: 1, sweep: 1, charge: 1, shot: 1, lay: 1, super: 1 };

  function attack(f, id) {
    if (id === 'super') { if (f.meter < 100) return false; f.meter = 0; if (human(f)) emit('attack', 'super'); startSuper(f); return true; }
    const m = C[id] || (id === 'lay' ? LAY : f.f.moves[id]); if (!m) return false;
    f.nAtk = (f.nAtk || 0) + 1; f.force = 0; f.link = 0; f.touched = 0; f.hidden = 0; f.hitB = 0; f.blk = 0; f.sup0 = f.f.sup; if (m.cost) f.meter = Math.max(0, f.meter - m.cost); if (human(f)) emit('attack', id);
    f.mv = m; f.hit = new Set(); f.trail = []; f.fired = false; f.crouch = 0; set(f, 'atk');
    f.meter = Math.min(100, f.meter + 1.5);
    if (m.hop) { f.vy = -m.hop; f.y = Math.min(f.y, -.1); if (m.vx) f.vx = m.vx * f.face; } else if (ground(f)) f.vx *= .35;
    if (m.inv) f.inv = Math.max(f.inv, m.inv);
    if (f.side === 0 || !street) { const n = m.proj && id === 'shot' ? SHOTS[m.proj] : NAMES[m.name]; if (m.script) { if (human(f)) banner(tl(m.name) + ' !', f.f.col); } else if (n) note(f, tl(n)); }
    // Refaire sans cesse le même enchaînement l'émousse : varier paie
    if (m.script) { f.same = f.last === id ? (f.same || 0) + 1 : 0; f.last = id; f.stale = m.cost ? 1 : [1, .7, .45, .3][Math.min(3, f.same)]; if (human(f) && f.same && !m.cost && !training()) note(f, tl('VARIE TES COUPS !')); if (!human(f) && !street) note(f, tl(m.name) + ' !'); } else f.stale = f.same && ['light', 'kick', 'heavy'].includes(id) ? [1, .85, .65, .5][Math.min(3, f.same)] : 1;
    SND.play(m.big ? 'whoosh' : 'whoosh'); return true;
  }
  const banner = (txt, col) => { finName = { txt, col, t: 0 }; };
  const note = (f, txt) => { notes = notes.filter(n => n.side !== f.side); notes.push({ side: f.side, txt, t: 0 }); };

  // ── Coups fatals ───────────────────────────────────────────────
  function startSuper(f) {
    f.mv = f.f.moves.super; f.sup = f.f.sup; f.hit = new Set(); set(f, 'super'); f.vx = 0; f.inv = 40; f.y = Math.min(0, f.y); f.vy = 0;
    cine = { f, t: 0, dur: 38, txt: tl(SUPN[f.sup]) }; SND.play('super'); setTimeout(() => running && SND.play(f.f.cry || 'coq'), 180);
  }
  const zone = (f, x0, x1, dmg, o) => { for (const e of fs) if (e.side !== f.side) { const d = (e.x - f.x) * f.face; if (d > x0 - e.w && d < x1 + e.w) strike(f, e, Object.assign({ dmg, stun: 22, kb: 3, lift: 0, lvl: 'm', mt: 0, sup: 1 }, o)); } };
  const S = {
    cocorico(f, t, e) { if (t % 7 === 0 && t < 44) { FX.add({ k: 'ring', x: f.x + 50 * f.face, y: G - f.h * .8 * 1, s: 20, e: 330, col: f.f.col, w: 15, life: 24 }); zone(f, 0, 360, 6, { kb: 1.4 }); shake = 9; } if (t === 20 || t === 28 || t === 36) shoot(f, 'oeuf', { vy: -7.5 + (t - 28) * .18, vx: 7 + (t - 20) * .24, dmg: 9 }); if (t === 48) zone(f, 0, 360, 9, { lift: 9, kb: 9, big: 1 }); },
    cartes(f, t) { if (t % 3 === 0 && t < 48) { const i = t / 3; shoot(f, 'carte', { vy: Math.sin(i * .9) * 3.4, vx: 12.5, dmg: 4.6, y: -f.h * .55 + Math.sin(i * 1.7) * 26, n: i, sup: 1 }); SND.play('slash'); } },
    bordee(f, t, e) { if (t === 2) SND.play('gun'); if (t % 8 === 0 && t < 52) { const x = (e ? e.x : f.x + 200 * f.face) + rnd(-46, 46); proj.push(mk(f, 'boulet', x - 30 * f.face, -420, 2.4 * f.face, 14, { dmg: 11, sup: 1, g: .3 })); SND.play('gun'); } },
    decret(f, t, e) { if (t % 8 === 0 && t < 54) { const x = (e ? e.x : f.x + 180 * f.face) + rnd(-22, 22); FX.bolt(x, -20, G, f.f.col); SND.play('zap'); shake = 12; white = .5; whiteCol = f.f.col; for (const o of fs) if (o.side !== f.side && Math.abs(o.x - x) < 52 + o.w) strike(f, o, { dmg: 7.4, stun: 22, kb: 1, lift: t > 44 ? 9 : 0, lvl: 'm', mt: 0, sup: 1, big: t > 44 }); } },
    phenix(f, t) { f.inv = 6; FX.ember(f.x, G + f.y - 50, '#ff7a1e', 3); if (t < 50) { f.vx = 13 * f.face; f.y = -34 - Math.sin(t * .2) * 16; f.vy = 0; if (t % 5 === 0) { f.hit.clear(); SND.play('fire'); } zone(f, -30, 70, 8, { kb: 2, lift: 3.4, once: f.hit }); if ((f.face > 0 && f.x > limits()[1] - 40) || (f.face < 0 && f.x < limits()[0] + 40)) f.face *= -1; } if (t === 52) { FX.boom(f.x, G - 60, 170, '#ff7a1e'); SND.play('boom'); shake = 20; zone(f, -150, 150, 14, { lift: 10, kb: 10, big: 1 }); f.vy = 0; } },
    griffes(f, t, e) { if (t < 50 && e) { const d = (e.x - f.x) * f.face; f.vx = d > e.w + 34 ? 15 * f.face : 0; if (t % 5 === 0 && d < e.w + 110) { FX.slash(e.x + rnd(-14, 14), G + e.y - e.h * .5 + rnd(-30, 30), rnd(-1.2, 1.2), 82, f.f.col, 1.3); SND.play('slash'); strike(f, e, { dmg: 4.8, stun: 22, kb: .8, lift: 0, lvl: 'm', mt: 0, sup: 1 }); ghost(f); } } if (t === 52) zone(f, -10, 120, 11, { lift: 9, kb: 9, big: 1 }); },
    meute(f, t) { if (t % 9 === 0 && t < 50) { proj.push(mk(f, 'molosse', f.x - 200 * f.face, 0, 12.5 * f.face, 0, { dmg: 9, sup: 1 })); SND.play('chien'); } },
    tornade(f, t) { f.inv = 4; if (t < 58) { f.vx = 5.6 * f.face; if (t % 6 === 0) { f.hit.clear(); SND.play('whoosh'); FX.dust(f.x, G, 3, stage.dust); } zone(f, -46, 74, 5.4, { kb: 1.6, lift: 1.4, once: f.hit }); if (t % 14 === 0) shoot(f, 'banane', { vy: -3, dmg: 5 }); } if (t === 60) zone(f, -60, 110, 10, { lift: 10, kb: 9, big: 1 }); },
    seisme(f, t) { if (t === 1) { f.vy = -12; f.y = -1; f.stomp = 1; } if (f.stomp && t > 6 && ground(f)) { f.stomp = 0; f.quakeT = t; shake = 26; SND.play('boom'); FX.shock(f.x, G, 330, '#ffc46a', 2); FX.rocks(f.x, G, 18); zone(f, -400, 400, 15, { lift: 8, kb: 5, big: 1, lvl: 'l' }); for (const d of [-1, 1]) proj.push(mk(f, 'onde', f.x, 0, 9.4 * d, 0, { dmg: 10, sup: 1 })); } if (f.quakeT && t > f.quakeT && t % 8 === 0 && t < 62) { FX.rocks(f.x + rnd(-260, 260), G, 5); shake = 10; } if (t > 62) f.quakeT = 0; },
    carottes(f, t, e) { if (t % 4 === 0 && t < 54) { const x = (e ? e.x : f.x + 200 * f.face) + rnd(-74, 74); proj.push(mk(f, 'carotte', x - 60 * f.face, -400, 3 * f.face, 11, { dmg: 6.2, sup: 1, g: .3 })); SND.play('shot'); } },
    maree(f, t) { if (t % 14 === 1 && t < 48) { for (const o of [0, 26]) proj.push(mk(f, 'vague', f.x - (90 + o) * f.face, 0, (8.4 + t * .05) * f.face, 0, { dmg: 9.5, sup: 1, n: o })); SND.play('water'); shake = 11; } },
    encierro(f, t) { f.inv = 4; if (t < 62) { f.vx = 15 * f.face; if (t % 2) { ghost(f); FX.dust(f.x - 30 * f.face, G, 2, stage.dust, -f.face); FX.ember(f.x - 20 * f.face, G - 10, '#ff5a1e', 2); } if (t % 8 === 0) { f.hit.clear(); SND.play('big'); shake = 8; } zone(f, -20, 70, 7.6, { kb: 3, lift: 4.5, once: f.hit, big: 1 }); const [a, b] = limits(); if (f.face > 0 && f.x > b - 40 || f.face < 0 && f.x < a + 40) f.face *= -1; } else f.vx *= .7; },
    flambee(f, t) { if (t % 7 === 0 && t < 52) { const x = f.x + (60 + t * 7) * f.face; for (let i = 0; i < 9; i++) FX.add({ k: 'fire', x: x + rnd(-16, 16), y: G - i * 17, vx: 0, vy: -rnd(1, 4), s: 30 - i * 1.7, col: i > 5 ? '#ffd34d' : '#ff5a14', life: rnd(18, 30), g: -.05, dr: .97 }); SND.play('fire'); shake = 8; for (const e of fs) if (e.side !== f.side && Math.abs(e.x - x) < 40 + e.w) strike(f, e, { dmg: 10, stun: 24, kb: 3, lift: 6, lvl: 'm', mt: 0, sup: 1, big: 1 }); } }
  };

  // ── Projectiles ────────────────────────────────────────────────
  const mk = (f, k, x, y, vx, vy, o = {}) => Object.assign({ k, f, side: f.side, x, wy: y, vx, vy, g: FX.PROJ[k].g || 0, dmg: FX.PROJ[k].dmg, t: 0, life: FX.PROJ[k].life || 150, hits: new Set(), n: (Math.random() * 4) | 0 }, o);
  function shoot(f, k, o = {}) {
    const d = FX.PROJ[k], p = mk(f, k, f.x + (o.dx ?? f.w + 16) * f.face, o.y ?? (d.ground ? 0 : f.y - f.h * .55), (o.vx || d.v) * f.face, o.vy ?? d.vy ?? 0, o); delete p.y; p.vx = (o.vx || d.v) * f.face; if (k === 'plume') p.col = window.CFBird.LOOKS[f.f.art] ? window.CFBird.LOOKS[f.f.art].neck : '#c96a26'; proj.push(p); return p;
  }
  function fire(f, m) {
    const n = m.count || 1, d = FX.PROJ[m.proj]; for (let i = 0; i < n; i++) shoot(f, m.proj, { vy: (d.vy || 0) + (i - (n - 1) / 2) * (d.spread || 1.5), dmg: m.dmg ? m.dmg / Math.sqrt(n) : d.dmg / Math.sqrt(n), n: i, dx: m.id === 'lay' ? 30 : undefined });
    SND.play(m.proj === 'eau' ? 'water' : m.proj === 'boulet' ? 'gun' : m.proj === 'feu' ? 'fire' : m.proj === 'ouaf' ? 'chien' : 'shot'); if (m.proj === 'boulet') { FX.boom(f.x + 50 * f.face, G + f.y - f.h * .55, 34); f.vx = -3 * f.face; }
  }
  function stepProj() {
    const [x0, x1] = limits();
    for (const p of proj) {
      const d = FX.PROJ[p.k]; p.t++; p.vy += p.g; if (d.back) p.vx -= Math.sign(p.vx0 ??= p.vx) * .27; if (d.home) { const e = foe(p.f); if (e) p.vy += clamp((e.y - e.h * .5 - p.wy) * .004, -d.home * 2, d.home * 2); }
      p.x += p.vx; p.wy += p.vy; if (d.back && Math.sign(p.vx) !== Math.sign(p.vx0)) { if (!p.turn) { p.turn = 1; p.hits.clear(); } if (Math.abs(p.x - p.f.x) < 26) p.dead = 1; }
      if (p.k === 'feu' && p.t % 2) FX.ember(p.x, G + p.wy, '#ff7a1e'); if (p.k === 'eau' && p.t % 2) FX.add({ k: 'drop', x: p.x, y: G + p.wy, vx: rnd(-2, 2), vy: rnd(-2, 1), s: rnd(1.5, 3.5), col: '#aee4ff', life: 18, g: .3, dr: .98 });
      if (p.wy >= -2 && !d.ground && p.vy > 0) { if (d.boom) explode(p); else FX.dust(p.x, G, 2, stage.dust); p.dead = 1; }
      if (p.t > p.life || p.x < x0 - 130 || p.x > x1 + 130) p.dead = 1; if (p.dead) continue;
      for (const q of proj) if (q.side !== p.side && !q.dead && !d.ground && Math.abs(q.x - p.x) < d.r + FX.PROJ[q.k].r && Math.abs(q.wy - p.wy) < 34) { q.dead = p.dead = 1; FX.impact((p.x + q.x) / 2, G + p.wy, 1, '#fff', 1); SND.play('block'); }
      for (const e of fs) if (e.side !== p.side && !p.hits.has(e) && e.st !== 'ko') { const top = e.y - e.h * (e.crouch ? .62 : 1), cy = d.ground ? p.wy - 14 : p.wy; if (Math.abs(e.x - p.x) < e.w + d.r && cy > top - d.r && cy < e.y + d.r) { p.hits.add(e); if (e.inv > 0) continue; const ok = strike(p.f, e, { dmg: p.dmg, stun: 20, kb: p.sup ? 2 : 5, lift: d.lift || (d.boom ? 5 : 0), lvl: d.lvl || 'm', mt: p.sup ? 0 : 5, big: d.big, proj: 1, sup: p.sup, dir: Math.sign(p.vx) || 1, raw: p.raw }); if (d.boom) explode(p, 1); if (!d.pierce) { p.dead = 1; break; } } }
    }
    proj = proj.filter(p => !p.dead);
  }
  function explode(p, soft) { const r = FX.PROJ[p.k].boom, y = G + Math.min(-8, p.wy); FX.boom(p.x, y, r); SND.play('boom'); shake = Math.max(shake, 11); if (!soft) for (const e of fs) if (e.side !== p.side && !p.hits.has(e) && Math.abs(e.x - p.x) < r + e.w * .6 && e.y > -90) strike(p.f, e, { dmg: p.dmg * .75, stun: 20, kb: 5, lift: 5, lvl: 'm', mt: 3, big: 1, sup: p.sup, dir: Math.sign(e.x - p.x) || 1, raw: p.raw }); }

  // ── Impact ─────────────────────────────────────────────────────
  function strike(a, d, m) {
    if (d.st === 'ko' || d.st === 'getup' || d.dead || (d.inv > 0) || round && round.st !== 'fight') return false; if (d.st === 'down' && !m.sup) return false;
    if (m.once) { if (m.once.has(d)) return false; m.once.add(d); }
    const dir = m.dir || (d.x >= a.x ? 1 : -1), hy = G + d.y - d.h * (m.lvl === 'l' ? .24 : .62), hx = d.x - dir * d.w * .5;
    // Un adversaire aguerri se dégage d'un enchaînement téléphoné
    if (human(a) && d.lvl > .4 && d.st === 'hurt' && ground(d) && !m.sup && !m.cost && !m.proj && Math.random() < (d.lvl - .4) * (.42 + Math.min(3, a.same || 0) * .22)) { d.block = 1; d.face = -dir; set(d, 'guard'); d.ai.guard = 16; }
    // Garde
    if (d.block && ground(d) && FREE[d.st] | d.st === 'guard' && d.face === -dir && (m.lvl !== 'l' || d.crouch || m.sup || m.proj)) {
      const chip = m.raw ? 0 : m.dmg * a.pow * .12 / d.def; d.hp = Math.max(1, d.hp - chip); d.stun = 9 + (m.big ? 7 : 0); set(d, 'guard'); d.vx = dir * (m.kb * .8 + 1.4); if (!m.proj && Math.abs(a.x - d.x) < 160) a.vx -= dir * 1.4; if (human(d)) emit('guard'); if (m.scr) a.blk = 1; d.meter = Math.min(100, d.meter + (m.scr ? 1.5 : 3)); a.meter = Math.min(100, a.meter + (m.scr ? 0 : 2)); FX.guard(hx, hy); SND.play('block'); stop = Math.max(stop, 3); return true;
    }
    const fresh = !(a.comboT > 0 && a.comboOn === d); a.combo = fresh ? 1 : a.combo + 1; a.comboOn = d; a.comboT = 52;
    if (human(a)) emit('hit', m.id); d.q = []; d.chain = ''; const sc = m.fin ? .75 : m.sup ? Math.max(.55, 1 - (a.combo - 1) * .035) : Math.max(.3, 1 - (a.combo - 1) * .11), dmg = m.raw ? m.dmg : m.dmg * a.pow * sc * (m.sup ? 1 : a.stale || 1) / d.def;
    d.hp -= dmg; d.regen = 0; d.flash = m.big ? 9 : 6; a.meter = Math.min(100, a.meter + (m.mt || 0)); d.meter = Math.min(100, d.meter + 4.5); d.buf = null;
    const heavy = m.big || dmg > 17, arm = d.f.armor && !m.big && !m.sup && !m.proj && d.hp > 0 && (d.st === 'atk' || d.giant);
    FX.impact(hx, hy, heavy ? 1.5 : .6, a.f.col, dir); FX.burst(d.f.fx, hx, hy, heavy ? 9 : 4, dir, heavy ? 1.2 : .8); if (heavy) FX.blood(hx, hy, 7, dir); if (m.splash) { FX.shock(d.x, G, 130, a.f.col); FX.add({ k: 'ring', x: hx, y: hy, s: 20, e: 150, col: a.f.col, w: 14, life: 20 }); }
    if (m.slash) FX.slash(hx, hy, rnd(-.7, .7), 66, '#fff', 1); FX.text(d.x + rnd(-14, 14), G + d.y - d.h - 6, String(Math.max(1, Math.round(dmg))), heavy ? '#ffb02e' : '#fff', heavy ? 26 : 18);
    SND.play(m.bong ? 'bong' : m.slash ? 'slash' : heavy ? 'big' : 'hit'); if (m.slash || m.bong) SND.play(heavy ? 'big' : 'hit');
    stop = Math.max(stop, m.sup ? 1 : heavy ? 6 : 3); shake = Math.max(shake, heavy ? 10 : 4); if (heavy && d.hp > 0) white = Math.max(white, .1);
    if (d.hp <= 0) { ko(a, d, dir); return true; }
    if (arm) return true;
    d.mv = null; d.sup = null; d.block = 0; d.crouch = 0; d.face = -dir; d.vx = dir * m.kb;
    if (cine && cine.f === d) cine = null;
    const over = a.combo > 9 && !m.sup && (!m.scr || m.fin);   // au-delà de neuf coups, on se dégage, mais jamais au milieu d'un coup extraordinaire
    if (m.lift || !ground(d)) { d.jug++; d.vy = -Math.max(4.6, (m.lift || 5) - d.jug * .8) / (d.giant ? 1.5 : 1); d.y = Math.min(d.y, -1); set(d, 'fall'); if (over || d.jug > 7) d.inv = 50; }
    else { d.stun = m.stun * (over ? .4 : 1); d.low = m.lvl === 'l'; if (over) d.inv = 26; set(d, 'hurt'); }
    return true;
  }
  function ko(a, d, dir) {
    d.hp = 0; d.vx = dir * 6.5; d.vy = -8.4; d.y = Math.min(d.y, -1); d.mv = null; d.block = 0; d.dir = dir; set(d, 'ko'); d.face = -dir; d.flash = 12;
    if (street) { street.onKill(d, a); return; } if (d.trained) return;
    round.st = 'ko'; round.t = 0; slow = .28; slowT = 74; shake = 20; white = .85; whiteCol = '#fff'; FX.boom(d.x, G + d.y - d.h * .5, 96, a.f.col); FX.burst(d.f.fx, d.x, G - d.h * .5, 24, dir, 1.6); SND.play('ko'); SND.play(d.f.cry || 'coq'); big('K.O. !', '#ff3b4e', 80, 74); cine = null; a.combo = 0; if (a.side < 2) round.wins[a.side]++; round.win = a;
  }
  const big = (txt, col, dur, size) => say.push({ txt: tl(txt), col, t: 0, dur, size });

  // ── Un pas de combattant ───────────────────────────────────────
  const limits = () => street ? [cam.x - VW / 2 + 84, cam.x + VW / 2 + 150] : [84, WORLD - 84];
  function ghost(f) { if (view) { view.ghost(f); return; } if (f.buf2) { const g = f.ghosts.length > 4 ? f.ghosts.shift() : { cv: document.createElement('canvas') }; if (g.cv.width !== f.buf2.width) { g.cv.width = f.buf2.width; g.cv.height = f.buf2.height; } const c = g.cv.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(f.buf2, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = f.f.col; c.globalAlpha = .75; c.fillRect(0, 0, g.cv.width, g.cv.height); c.globalAlpha = 1; g.x = f.x; g.y = f.y; g.t = 0; f.ghosts.push(g); } }

  function stepFighter(f, inp, cmd) {
    f.t++; f.ph += Math.abs(f.vx) * .0085 / (f.f.spec.leg / 60); if (f.flash > 0) f.flash--; if (f.inv > 0) f.inv--; if (f.comboT > 0 && --f.comboT === 0) f.combo = 0; if (f.ghost > f.hp) f.ghost = Math.max(f.hp, f.ghost - (f.st === 'hurt' ? 0 : f.max * .008)); if (f.blink > 0) f.blink--; else if (Math.random() < .006) f.blink = 7;
    const e = foe(f), fwd = f.face > 0 ? inp.right : inp.left, back = f.face > 0 ? inp.left : inp.right, g = ground(f);
    const L = f.dirs, dn = inp.down ? 'd' : fwd ? 'f' : back ? 'b' : ''; if (dn && (!L.length || L[L.length - 1].d !== dn || f.lastD !== dn)) { L.push({ d: dn, t: frameNo }); if (L.length > 6) L.shift(); } f.lastD = dn;
    for (const b of ATK) if (inp[b] && !(f.prev || {})[b]) if (human(f) && b !== 'super') press(f, inp, b); else { f.buf = intent(f, inp, b); f.bufT = human(f) ? 45 : 9; } f.prev = inp; if (cmd) { f.buf = cmd; f.bufT = 7; } if (f.bufT > 0 && --f.bufT === 0) f.buf = null; if (human(f)) pump(f);
    // Se retourner : toujours face à l'adversaire, sauf le joueur dans la rue
    if (FREE[f.st] && g) { if (street && f.side === 0) { if (inp.right) f.face = 1; else if (inp.left) f.face = -1; else if (e && Math.abs(e.x - f.x) < 150) f.face = e.x >= f.x ? 1 : -1; } else if (e) f.face = e.x >= f.x ? 1 : -1; }
    const go = () => { if (!f.buf) return false; const id = g ? f.buf : f.buf === 'super' ? null : f.buf === 'nova' ? 'nova' : C[f.buf] ? null : AIR[f.buf]; if (id && !g && f.airUsed) return false; if (id && attack(f, id)) { if (!g) f.airUsed = 1; f.buf = null; return true; } if (f.buf === 'super') f.buf = null; return false; };

    switch (f.st) {
      case 'idle': case 'walk': case 'crouch': case 'block': {
        f.jug = 0; f.airUsed = 0; f.block = 0; f.crouch = inp.down ? 1 : 0; if (go()) break;
        if (inp.up && !inp.down) { set(f, 'pre'); f.jd = fwd ? 1 : back ? -1 : 0; break; }
        const threat = e && (e.st === 'atk' || e.st === 'super' || proj.some(p => p.side !== f.side && Math.abs(p.x - f.x) < 190)) && Math.abs(e.x - f.x) < 330, solo = street && f.side === 0;
        const guarding = solo ? (inp.down && !fwd) || (back && threat) : back || autoGuard(f, e, inp, threat);
        if (guarding) f.block = 1; if (inp.down) { if (f.st !== 'crouch') set(f, 'crouch'); f.vx *= .6; break; }
        if (guarding && threat) { if (f.st !== 'block') set(f, 'block'); f.vx *= .5; break; }
        if (fwd || (back && !solo)) { if (f.st !== 'walk') set(f, 'walk'); const v = back && mode === 'tutorial' && e.lesson ? 0 : f.f.spd * (fwd ? 1 : -.78) * f.face * (f.slowed || 1); f.vx = lerp(f.vx, v, .3); f.wd = fwd ? 1 : -1; } else { if (f.st !== 'idle') set(f, 'idle'); f.vx *= .7; } break;
      }
      case 'pre': f.vx *= .8; if (f.buf && go()) break; if (f.t > 4) { f.vy = -f.f.jump; f.y = -1; f.vx = f.jd * f.f.spd * 1.35 * f.face; f.airUsed = 0; set(f, 'air'); FX.dust(f.x, G, 5, stage.dust); SND.play('jump'); } break;
      case 'air': if (!f.airUsed) go(); if (f.st === 'air') f.vx += ((fwd ? 1 : back ? -1 : 0) * f.face) * .13; f.vx = clamp(f.vx, -6.4, 6.4); break;
      case 'atk': stepAttack(f, inp, go); break;
      case 'super': { if (cine) break; const t = ++f.supT; if (t === 1) FX.add({ k: 'ring', x: f.x, y: G - f.h * .5, s: 10, e: 260, col: f.f.col, w: 20, life: 24 }); if (f.sup) S[f.sup](f, t, e); if (t % 4 === 0) ghost(f); if (!['phenix', 'griffes', 'tornade', 'encierro'].includes(f.sup)) f.vx *= .8; if (t > 74 && ground(f)) { set(f, 'idle'); f.sup = null; } else if (t > 74) { f.sup = null; set(f, 'air'); f.airUsed = 1; } break; }
      case 'guard': if (f.buf === 'nova' && go()) break; f.vx *= .86; f.block = 1; f.crouch = inp.down ? 1 : 0; if (--f.stun <= 0) set(f, back ? 'block' : 'idle'); break;
      case 'hurt': if (f.buf === 'nova' && go()) break; f.vx *= .87; if (--f.stun <= 0) { set(f, 'idle'); f.combo = 0; } break;
      case 'fall': if (g && f.t > 3) { FX.dust(f.x, G, 8, stage.dust); SND.play('land'); shake = Math.max(shake, 4); f.vx *= .4; set(f, 'down'); f.inv = 0; } break;
      case 'down': f.vx *= .84; if (f.t > (f.lvl ? 26 : 20)) { set(f, 'getup'); f.inv = 26; } break;
      case 'getup': f.vx *= .8; if (f.t > 16) { set(f, 'idle'); f.jug = 0; } break;
      case 'ko': if (g && f.t > 4 && !f.landed) { f.landed = 1; FX.dust(f.x, G, 14, stage.dust); SND.play('land'); shake = Math.max(shake, 9); if (Math.abs(f.vx) > 2) { f.vy = -3.6; f.y = -1; } } if (g) f.vx *= .86; break;
      case 'win': f.vx *= .8; break;
    }
    if (f.st !== 'super' || cine) f.supT = 0;
    // Physique
    if (!(cine && cine.f === f)) { f.x += f.vx; if (f.y < 0 || f.vy < 0) { f.y += f.vy; if (!(f.st === 'super' && f.sup === 'phenix')) f.vy += GRAV * (f.st === 'fall' ? .92 : 1); if (f.y >= 0) { f.y = 0; f.vy = 0; if (f.st === 'air' || f.st === 'atk' && (f.mv.air || f.mv.hop && f.t > f.mv.su)) { FX.dust(f.x, G, 5, stage.dust); SND.play('land'); if (f.st === 'air' || f.mv.air) { set(f, 'idle'); f.mv = null; } } } } }
    const [x0, x1] = limits(); f.x = clamp(f.x, f.side && street ? cam.x - VW / 2 - 130 : x0, x1); const dv = f.vx * f.face; f.sv += (dv * .055 - f.sway) * .16; f.sv *= .84; f.sway = clamp(f.sway + f.sv, -1, 1.2); if (!street && f.trainRegen) trainStep(f);
  }

  /** En FACILE, le coq lève parfois la garde tout seul si on ne touche à rien. */
  function autoGuard(f, e, inp, threat) { if (!opts.assist || !human(f) || !threat) { f.ag = undefined; return false; } if (f.ag === undefined) f.ag = Math.random() < .6; return f.ag && !Object.values(inp).some(Boolean); }

  function stepAttack(f, inp, go) {
    const m = f.mv, t = f.t; if (!m) { set(f, 'idle'); return; } const end = m.su + m.ac + m.re;
    if (f.force && f.buf && t <= 10 && !m.script) { f.force = 0; if (go()) return; }
    if (m.script) { if (ground(f)) f.vx *= .84; m.run(f, t); if (f.t >= m.len + (f.blk && !m.cost ? 20 : 0) && ground(f)) { f.mv = null; set(f, 'idle'); } return; }
    // Aimant léger : le coq fait le petit pas qui manque pour toucher
    if (human(f) && t < m.su && ground(f) && (m.id === 'light' || m.id === 'kick' || m.id === 'heavy')) { const e = foe(f); if (e) { const gap = (e.x - f.x) * f.face - e.w - f.w; if (gap > 8 && gap < 105) f.x += Math.min(5.5, gap * .24) * f.face; } }
    if (m.dash) { if (t >= m.su * .7 && t < m.su + m.ac) { f.vx = m.dash * f.face; if (t % 3 === 0) { ghost(f); FX.dust(f.x - 20 * f.face, G, 1, stage.dust, -f.face); } } else f.vx *= .8; } else if (ground(f)) f.vx *= .82; if ((m.id === 'flip' || m.id === 'up') && t % 4 === 0 && t < m.su + m.ac) ghost(f);
    if (t === 3 && m.dash && m.hop) f.vy = -m.hop;
    if (m.proj) { if (t === m.su && !f.fired) { f.fired = true; fire(f, m); } }
    else if (t >= m.su && t < m.su + m.ac) {
      const k = f.f.scale * f.size, [bx, by, bw, bh] = m.box, x0 = f.face > 0 ? f.x + bx * k : f.x - (bx + bw) * k, y0 = f.y + by * k;
      for (const e of fs) if (e.side !== f.side && !f.hit.has(e)) { const eh = e.h * (e.crouch ? .64 : e.st === 'fall' ? .6 : .94); if (x0 < e.x + e.w && x0 + bw * k > e.x - e.w && y0 < e.y && y0 + bh * k > e.y - eh) { f.hit.add(e); if (strike(f, e, m)) { f.touched = t; if (m.dash) f.vx *= .3; } } }
      if (t === m.su) { if (m.quake) { shake = Math.max(shake, 12); SND.play('big'); FX.shock(f.x + 60 * f.face, G, 110, stage.dust); FX.rocks(f.x + 60 * f.face, G, 5); } if (m.wave) proj.push(mk(f, 'onde', f.x + 70 * f.face, 0, 8.6 * f.face, 0, { dmg: 8 })); }
    }
    if (f.link && f.buf && ground(f) && canLink(f)) { f.link = 0; if (go()) return; }
    // Enchaînement : un coup qui touche peut être prolongé
    if (f.touched && t > f.touched + 2 && f.buf && ground(f) && !SPECIAL[m.id] && (f.buf !== m.id || m.id === 'light') && (SPECIAL[f.buf] || C[f.buf] || m.id === 'light' || m.id === 'low')) { f.touched = 0; if (go()) return; }
    if (t >= end && (ground(f) || m.air)) { f.touched = 0; f.mv = null; set(f, ground(f) ? 'idle' : 'air'); if (!ground(f)) f.airUsed = 1; } else if (t >= m.su + m.ac && !ground(f) && m.hop && t >= end) { f.mv = null; set(f, 'air'); f.airUsed = 1; }
  }

  function poseOf(f) {
    const L = A.LIB[f.f.fam], T = f.tgt; let k = .28; T.yaw = 1; T.pivot = 0; f.lift = 0;
    switch (f.st) {
      case 'idle': A.idle(T, f.f.fam, time + f.side * 1.7); break;
      case 'walk': A.walk(T, f.f.fam, f.ph % 1, f.wd || 1); k = .45; break;
      case 'crouch': Object.assign(T, f.block ? L.blockLow : L.crouch); k = .4; break;
      case 'pre': Object.assign(T, L.crouch); k = .5; break;
      case 'block': case 'guard': Object.assign(T, f.crouch ? L.blockLow : L.block); if (f.st === 'guard') T.hx -= .1; k = .5; break;
      case 'air': blend(T, L.jump, L.fall, clamp((f.vy + 5) / 10, 0, 1)); if (f.f.bird) { const w = Math.sin(time * 26) * .45; T.ay += w; T.by += w; } k = .35; break;
      case 'atk': f.an = f.mv.id; if (f.mv.script) { scriptPose(f, T, L); k = .8; } else { A.attack(T, f.f.fam, f.mv.id, f.t, f.mv.su, f.mv.ac, f.mv.re); k = f.t < f.mv.su ? .72 : .9; } break;
      case 'super': { const m = L.m.super; if (cine) blend(T, L.stance, m.w, A.e3(clamp(cine.t / 14, 0, 1))); else Object.assign(T, m.s); T.ay += Math.sin(time * 40) * .05; if (cine && cine.t > 24) blend(T, m.w, m.s, A.i3(clamp((cine.t - 24) / 12, 0, 1))); if (!cine && f.sup === 'tornade') { Object.assign(T, L.m.sweep.s); T.yaw = Math.cos(f.supT * .75); } if (!cine && f.sup === 'griffes') A.attack(T, f.f.fam, f.supT % 20 < 10 ? 'heavy' : 'light', f.supT % 10 * 1.6, 5, 4, 7); if (!cine && f.sup === 'encierro') { Object.assign(T, L.m.charge.s); T.fx = Math.sin(f.supT * .6) * .9; T.gx = -T.fx; T.gy = .2; } if (!cine && f.sup === 'phenix') { Object.assign(T, L.m.charge.s); T.fa = 1; } if (!cine && f.sup === 'cocorico') T.nx += Math.sin(f.supT * .9) * .1; k = .6; T.yaw ??= 1; break; }
      case 'hurt': Object.assign(T, f.low ? L.hitLow : L.hitHigh); if (f.stun < 7) blend(T, L.stance, T, f.stun / 7); k = .6; break;
      case 'fall': case 'ko': if (!ground(f)) { Object.assign(T, L.air); T.r = -1.05 - clamp(f.vy * .05, -.5, .45); T.pivot = 14; k = .3; } else { Object.assign(T, L.down); k = .4; } break;
      case 'down': Object.assign(T, L.down); k = .4; break;
      case 'getup': Object.assign(T, L.getup); k = .22; break;
      case 'win': Object.assign(T, L.win); { const b = Math.abs(Math.sin(f.t * .13)); T.c += .05 - b * .06; T.ay += Math.sin(f.t * .26) * .12; T.by -= Math.sin(f.t * .26) * .12; f.hopY = b * 9; } k = .2; break;
    }
    if (f.mv && f.st === 'atk' && A.LIB[f.f.fam].m[f.an]?.spin) { f.pose.r = T.r; blendNoR(f.pose, T, k); } else { if (f.pose.r > 3) f.pose.r -= TAU; blend(f.pose, f.pose, T, k); }
    f.pose.yaw = T.yaw; f.pose.pivot = lerp(f.pose.pivot || 0, f.st === 'atk' && f.an === 'flip' ? 26 : T.pivot || 0, .4);
    const low = f.st === 'down' || (f.st === 'ko' && ground(f)) || f.st === 'fall'; f.liftV = lerp(f.liftV || 0, low ? (f.f.bird ? 25 : f.f.spec.b[0] * .72) * (ground(f) ? 1 : .4) : 0, .35); if (f.st !== 'win') f.hopY = (f.hopY || 0) * .8;
  }
  function scriptPose(f, T, L) {
    const t = f.t, F0 = f.f.fam, at = (n, ...a) => { f.an = n; A.attack(T, F0, n, ...a); };
    switch (f.mv.id) {
      case 'mitraille': t < 28 ? at(t % 8 < 4 ? 'light' : 'heavy', 4 + t % 4, 4, 4, 5) : at('heavy', t - 27, 6, 5, 9); break;
      case 'ouragan': if (t < 37) { Object.assign(T, L.m.kick.s); T.yaw = Math.cos(t * .62); } else at('kick', t - 37, 1, 6, 8); break;
      case 'fusee': at('up', t, 7, 17, 18); if (t > 7 && t < 27) T.yaw = Math.cos((t - 7) * .63); break;
      case 'meteore': if (t < 22) at('flip', t, 3, 18, 4); else if (!f.land) { Object.assign(T, L.m.airKick.s); f.an = 'airKick'; } else Object.assign(T, L.crouch); break;
      case 'belier': at('charge', t, 10, 20, 18); break;
      case 'fantome': t < 10 ? Object.assign(T, L.m.charge.w) : t < 37 ? Object.assign(T, [L.m.kick.s, L.m.heavy.s, L.m.light.s, L.m.kick.s][((t - 11) / 6) & 3]) : at('heavy', t - 36, 1, 7, 9); break;
      case 'omelette': at('lay', t, 11, 10, 16); break;
      case 'nova': Object.assign(T, t < 7 ? L.m.super.w : L.m.super.s); break;
    }
  }
  function blendNoR(o, T, k) { const r = o.r; for (const i of KEYS) o[i] = lerp(o[i], T[i], k); o.r = r; }

  function pushApart() {
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
      const a = fs[i], b = fs[j]; if (a.st === 'ko' || b.st === 'ko' || a.st === 'down' || b.st === 'down' || (a.st === 'super' && ['phenix', 'griffes', 'encierro'].includes(a.sup)) || (b.st === 'super' && ['phenix', 'griffes', 'encierro'].includes(b.sup))) continue; if (Math.abs(a.y - b.y) > 78) continue;
      const min = (a.w + b.w) * (a.side === b.side ? .85 : 1.06), d = b.x - a.x, o = min - Math.abs(d); if (o > 0) { const s = d === 0 ? (i ? 1 : -1) : Math.sign(d); const ka = street ? (a.side === 0 ? .15 : b.side === 0 ? .85 : .5) : a.w > b.w * 1.4 ? .25 : b.w > a.w * 1.4 ? .75 : .5; a.x -= s * o * ka * .6; b.x += s * o * (1 - ka) * .6; const [x0, x1] = limits(); a.x = clamp(a.x, a.side && street ? -1e9 : x0, x1); b.x = clamp(b.x, b.side && street ? -1e9 : x0, x1); }
    }
  }

  // ── Intelligence artificielle ──────────────────────────────────
  function think(f) {
    const e = foe(f), i = { left: 0, right: 0, up: 0, down: 0 }, a = f.ai, L = f.lvl;
    if (f.lesson && e) { const d = Math.abs(e.x - f.x); if (d > 96 + f.w) i[e.x > f.x ? 'right' : 'left'] = 1; else if (frameNo % 75 === 0) return [i, 'heavy']; return [i, null]; } if (!e || f.passive || round && round.st !== 'fight') return [i, null];
    const d = Math.abs(e.x - f.x), fw = e.x > f.x ? 'right' : 'left', bk = fw === 'left' ? 'right' : 'left', reach = 62 + f.w + e.w * .8 + (f.f.moves.light.box[0] + f.f.moves.light.box[2] - 82) * .8, R = Math.random(); let cmd = null;
    if (f.hold) { if (d > 170) i[fw] = 1; else if (d < 110) i[bk] = 1; return [i, null]; }
    // Réflexe de garde : une seule décision par attaque adverse
    const danger = (e.st === 'atk' && e.t < e.mv.su + e.mv.ac && d < 175 + e.w && !e.mv.proj) || (e.st === 'super' && !street) || proj.some(p => p.side !== f.side && Math.abs(p.x - f.x) < 150 && Math.sign(p.vx) === Math.sign(f.x - p.x));
    if (danger) { const n = e.nAtk || 1; if (a.seen !== n) { a.seen = n; if (a.guard <= 0 || e.mv?.script) a.guard = R < .08 + L * .62 + (human(e) ? Math.min(3, e.same || 0) * L * .1 : 0) ? e.mv?.script && !e.mv.duo ? 46 : 24 : 0; a.low = e.mv && e.mv.lvl === 'l' && Math.random() < .3 + L * .6; if (L > .4 && !a.guard && e.y < -20 && d < 120 && Math.random() < L * .5) cmd = 'up'; } } else a.seen = 0;
    if (a.guard > 0) { a.guard--; i[bk] = 1; if (a.low) i.down = 1; return [i, cmd]; }
    // Un coup extraordinaire bloqué laisse une vraie ouverture
    if (FREE[f.st] && e.st === 'atk' && e.mv.script && e.blk && e.t > 38 && R < .04 + L * .3) return d < reach + 20 ? [i, f.meter >= 100 ? 'super' : R < L * .15 ? 'heavy' : 'kick'] : [(i[fw] = 1, i), 'charge'];
    // Punir une récupération ou un adversaire au sol qui se relève
    if (FREE[f.st] && e.st === 'atk' && e.t > e.mv.su + e.mv.ac && d < reach + 26 && R < .05 + L * .22) return [i, L > .6 && f.meter >= 100 ? 'super' : Math.random() < .5 ? 'heavy' : 'kick'];
    if (f.st === 'atk' && f.touched && !street && L > .4 && f.mv.id === 'light' && R < L * .13) return [i, ['mitraille', 'ouragan', 'fusee', 'belier', 'fantome'][Math.random() * 5 | 0]];
    if (f.st === 'atk' && f.touched && R < .05 + L * .42) return [i, f.mv.id === 'light' ? (Math.random() < .5 ? 'kick' : 'heavy') : Math.random() < .5 ? 'charge' : 'up'];
    if (f.st === 'air' && !f.airUsed && f.vy > -3 && d < 120 && R < .06 + L * .2) return [i, Math.random() < .5 ? 'kick' : 'heavy'];
    if (--a.t > 0) { if (a.dir === 'f') i[fw] = 1; if (a.dir === 'b') i[bk] = 1; if (a.dir === 'j' && a.t > a.jt) { i.up = 1; i[fw] = 1; } return [i, null]; }
    const wait = lerp(34, 7, L); a.dir = '';
    if (e.st === 'down' || e.st === 'getup') { a.dir = d < 130 ? 'b' : ''; a.t = 14; return [i, null]; }
    if (f.meter >= 100 && d < 260 && R < .12 + L * .3) { a.t = 30; return [i, 'super']; }
    if (d < reach) {
      const t = [['light', 26], ['heavy', 18 + L * 10], ['kick', 20], ['low', 12], ['sweep', 6 + L * 9], ['up', 3 + L * 5], ['', 24 * (1 - L) + 3], ['b', 8]]; let s = 0; for (const q of t) s += q[1]; let r = Math.random() * s, c = ''; for (const q of t) if ((r -= q[1]) <= 0) { c = q[0]; break; }
      a.t = wait * rnd(.5, 1.3); if (c === 'b') { a.dir = 'b'; a.t = rnd(9, 20); } else cmd = c || null;
    } else if (d < reach + 105) { if (R < .5) { a.dir = 'f'; a.t = rnd(6, 16); } else if (R < .6 + L * .12) { cmd = 'charge'; a.t = wait; } else if (R < .82) { a.dir = 'j'; a.t = 26; a.jt = 22; } else if (R < .9) { a.dir = 'b'; a.t = rnd(8, 18); } else { cmd = 'flip'; a.t = wait; } }
    else { if (R < .26 + L * .12 && !street) { cmd = 'shot'; a.t = wait + 16; } else if (R < .34 + L * .1) { cmd = 'charge'; a.t = wait; } else if (R < .44) { a.dir = 'j'; a.t = 28; a.jt = 24; } else { a.dir = 'f'; a.t = rnd(12, 30); } }
    return [i, cmd];
  }

  // ── Déroulé d'un round ─────────────────────────────────────────
  function newRound(first) {
    proj = []; FX.clear(); say = []; cine = null; slow = 1; slowT = 0; stop = 0;
    fs.forEach((f, i) => { Object.assign(f, { x: i ? 610 : 390, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, hp: f.max, ghost: f.max, mv: null, sup: null, block: 0, crouch: 0, inv: 0, flash: 0, combo: 0, comboT: 0, jug: 0, landed: 0, buf: null, trail: [], ghosts: [], stun: 0, airUsed: 0, touched: 0, hopY: 0 }); set(f, 'idle'); f.pose = P(A.LIB[f.f.fam].stance); f.ai.t = 20; });
    round.st = first && opts.vs !== false ? 'vs' : 'count'; round.t = 0; round.timer = (opts.time || 90) * 60; cam.x = 500; cam.z = 1.3; if (first && round.st === 'vs') vs = { t: 0 };
  }
  function stepRound() {
    round.t++;
    if (round.st === 'vs') { vs.t++; if (vs.t === 4) SND.play('big'); if (vs.t === 26) { SND.play(fs[0].f.cry || 'coq'); } if (vs.t === 58) SND.play(fs[1].f.cry || 'coq'); if (vs.t > 128) { vs = null; round.st = 'count'; round.t = 0; } return; }
    if (round.st === 'count') { if (round.t % 40 === 1 && round.t < 120) SND.play('count'); if (round.t >= 120) { round.st = 'fight'; round.t = 0; big('COMBAT !', '#ffd54a', 44, 66); SND.play('go'); } return; }
    if (round.st === 'fight') { if (training()) return; if (--round.timer <= 0) { const [a, b] = fs, w = a.hp / a.max === b.hp / b.max ? null : a.hp / a.max > b.hp / b.max ? a : b; round.st = 'ko'; round.t = 0; round.win = w; if (w) round.wins[w.side]++; big('TEMPS !', '#8fd0ff', 80, 66); } else if (round.timer < 600 && round.timer % 60 === 0) SND.play('count'); return; }
    if (round.st === 'ko') { if (round.t === 70 && round.win && ground(round.win) && round.win.st !== 'ko') { set(round.win, 'win'); round.win.face = round.win.side ? -1 : 1; SND.play(round.win.f.cry || 'coq'); FX.burst(round.win.f.fx, round.win.x, G - 90, 12, 0, 1.4); } if (round.t > 168) { if (Math.max(...round.wins) >= round.best) finish(); else { round.n++; if (fs[0].hp >= fs[0].max) round.flaw = 1; newRound(false); } } }
  }
  function finish() { const w = round.wins[0] > round.wins[1], fl = w && fs[0].hp >= fs[0].max * .999; api.stop(); opts.onEnd && opts.onEnd({ win: w, wins: round.wins.slice(), flawless: fl }); }
  function trainStep(f) { f.regen = (f.regen || 0) + 1; if (f.regen > 90) f.hp = Math.min(f.max, f.hp + f.max * .012); if (f.st === 'ko' && f.t > 70) { set(f, 'getup'); f.inv = 40; f.landed = 0; f.hp = f.max; f.ghost = f.max; } }

  function step() {
    time += 1 / 60; if (shake > .1) shake *= .88; else shake = 0; if (white > 0) white = Math.max(0, white - .06); for (const s of say) s.t++; say = say.filter(s => s.t < s.dur); if (finName && ++finName.t > 66) finName = null; for (const n of notes) n.t++; notes = notes.filter(n => n.t < 62); FX.step(G);
    for (const f of fs) for (const g of f.ghosts) g.t++;
    if (stop > 0) { stop--; return; }
    if (cine) { cine.t++; frameNo++; stepFighter(cine.f, {}, null); poseOf(cine.f); FX.ember(cine.f.x, G + cine.f.y - rnd(0, cine.f.h), cine.f.f.col, 2); camera(); if (cine && cine.t > cine.dur) { white = .7; whiteCol = cine.f.f.col; shake = 12; cine = null; } return; }
    frameNo++; if (street) { street.step(); } else { stepRound(); if (vs) return; }
    const live = street || round.st === 'fight', pin = live ? readInput() : (latch = {}, {});
    if (street) street.input(pin);
    for (const f of fs.slice()) { if (f.dead) continue; const [i, c] = !live ? [{}, null] : f.side === 0 && !f.auto ? [pin, null] : think(f); stepFighter(f, i, c); }
    pushApart(); stepProj(); for (const f of fs) poseOf(f); if (fs[0].meter >= 100 && !fs[0].full) { fs[0].full = 1; SND.play('ready'); if (!street) note(fs[0], tl('⚡ SUPER PRÊT !')); } if (fs[0].meter < 100) fs[0].full = 0; camera();
  }
    function camera() {
    if (street) { cam.z = lerp(cam.z, cine ? 1.3 : 1, .08); return; }
    const a = fs[0], b = fs[1]; let x = (a.x + b.x) / 2, z = clamp(520 / (Math.abs(a.x - b.x) + 210), 1, 1.34);
    if (Math.max(a.h - a.y, b.h - b.y) * z > 262) z = Math.max(1, 262 / Math.max(a.h - a.y, b.h - b.y));
    if (cine) { x = cine.f.x + 50 * cine.f.face; z = 1.62; } else if (round.st === 'ko' && round.win) { z = round.t < 60 ? 1.42 : 1.5; x = round.t < 60 ? x : round.win.x; }
    cam.z = lerp(cam.z, z, cine ? .16 : .07); const hw = VW / 2 / cam.z; cam.x = clamp(lerp(cam.x, x, cine ? .16 : .1), hw, WORLD - hw);
  }

  // ── Rendu ──────────────────────────────────────────────────────
  const BW = 400, BH = 330, BX = 200, BY = 300;     // tampon d'un combattant
  function drawFighter(c, f) {
    if (f.hidden && f.st === 'atk') return; const k = Math.min(res * (lite ? 1 : street ? .95 : 1.1), 2.1); f.buf2 ||= document.createElement('canvas'); const b = f.buf2, sc = f.giant || f.f.scale * f.size > 1.2 ? 1.25 : 1; const bw = Math.ceil(BW * sc * k), bh = Math.ceil(BH * sc * k); if (b.width !== bw) { b.width = bw; b.height = bh; f.ghosts = []; f.drawn = 0; }
    f.dn = (f.dn || 0) + 1; const fresh = !lite || !f.drawn || f.flash > 0 || f.side + f.dn & 1;
    if (fresh) { f.drawn = 1; const o = b.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, bw, bh); o.setTransform(k, 0, 0, k, BX * sc * k, BY * sc * k);
    const s = { time: time + f.side, sway: f.sway, face: f.face, size: f.size, lift: f.liftV / f.f.scale, blink: f.blink > 2 ? 1 : 0, mood: f.st === 'ko' ? 2 : f.st === 'down' ? 1 : f.st === 'hurt' || f.st === 'fall' ? 1 : f.st === 'win' ? 3 : (f.st === 'atk' && f.mv?.big) || f.st === 'super' ? 4 : 0 };
    FT.draw(o, f.id, f.pose, s);
    // Lumière du décor : liseré chaud en haut, ombre colorée en bas
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; const top = (BY * sc - f.h * 1.15) * k, g = o.createLinearGradient(0, top, 0, BY * sc * k); g.addColorStop(0, stage.rim + '55'); g.addColorStop(.3, stage.rim + '00'); g.addColorStop(1, stage.shade); o.fillStyle = g; o.fillRect(0, 0, bw, bh);
    if (f.flash > 0) { o.globalAlpha = f.flash > 4 ? .85 : .4; o.fillStyle = f.flash > 4 ? '#fff' : '#ff3b2f'; o.fillRect(0, 0, bw, bh); o.globalAlpha = 1; } }
    const y = G + f.y - (f.hopY || 0), X = BX * sc, Y = BY * sc;
    c.fillStyle = 'rgba(8,4,24,.42)'; c.beginPath(); c.ellipse(f.x, G + 2, f.w * 1.75 * clamp(1 + f.y / 260, .4, 1), 6.4 * clamp(1 + f.y / 260, .4, 1), 0, 0, TAU); c.fill();
    for (const q of f.ghosts) if (q.t < 16) { c.save(); c.globalAlpha = .5 * (1 - q.t / 16); c.globalCompositeOperation = 'lighter'; c.drawImage(q.cv, q.x - X, G + q.y - Y, BW * sc, BH * sc); c.restore(); }
    if (f.id === 'phenix' || (f.side === 0 && f.meter >= 100) || f.st === 'super') { FX.bloom(c, f.x, y - f.h * .5, f.h * (.78 + Math.sin(time * 9) * .05), f.f.col, f.st === 'super' ? .7 : .3); if (Math.random() < .3 && f.id === 'phenix') FX.ember(f.x, y - rnd(10, f.h), '#ff8a1f'); }
    const al = f.fade === undefined ? 1 : f.fade; if (al <= 0) return; c.save(); c.globalAlpha = al; if (f.inv > 0 && f.st !== 'super' && f.st !== 'atk' && frameNo % 6 < 3) c.globalAlpha *= .6; c.drawImage(b, f.x - X, y - Y, BW * sc, BH * sc); c.restore();
    swoosh(c, f);
  }
  /** Traînée lumineuse d'un coup : arc effilé le long de la zone d'impact. */
  function swoosh(c, f) {
    if (f.st !== 'atk' || f.mv.proj || f.mv.script) return; const m = f.mv, u = (f.t - m.su + 3) / (m.ac + 8); if (u < 0 || u > 1) return; const k = f.f.scale * f.size, [bx, by, bw, bh] = m.box, a = 1 - u;
    c.save(); c.translate(f.x, G + f.y); c.scale(f.face, 1); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .8;
    if (m.id === 'light' || m.id === 'low' || m.id === 'charge') { const y = (by + bh / 2) * k, l = (bx + bw) * k; for (const [w, q] of [[bh * .32, f.f.col], [bh * .13, '#fff']]) { c.beginPath(); c.moveTo(l * .25, y); c.quadraticCurveTo(l * .7, y - w * a, l * (1.02 + u * .1), y); c.quadraticCurveTo(l * .7, y + w * a, l * .25, y); c.fillStyle = q; c.fill(); } }
    else { const lowk = m.id === 'sweep' || m.id === 'kick' || m.id === 'airKick', cy = (m.id === 'sweep' ? -16 : m.id === 'kick' ? -78 : -f.f.spec.height * .5) * k, r = Math.max(bw, 78) * k * .92, a0 = { heavy: -2.1, flip: -2.6, up: 1, sweep: -.3, kick: .9, airHeavy: -2, airKick: -.6 }[m.id] ?? -1.8, a1 = { heavy: .75, flip: 1.6, up: -1.9, sweep: .3, kick: -.35, airHeavy: 1.1, airKick: .7 }[m.id] ?? .6; if (m.id === 'sweep') c.scale(1, .3); const e = A.e3(u), p0 = lerp(a0, a1, Math.max(0, e * 1.5 - .75)), p1 = lerp(a0, a1, Math.min(1, e * 1.35)); const Y = m.id === 'sweep' ? cy / .3 : cy;
      for (const [w, q] of [[27, f.f.col], [11, '#fff']]) { const n = 14; c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, g = lerp(p0, p1, t), R = r + w * .5 * t; c.lineTo(Math.cos(g) * R, Y + Math.sin(g) * R); } for (let i = n; i >= 0; i--) { const t = i / n, g = lerp(p0, p1, t), R = r - w * .5 * t; c.lineTo(Math.cos(g) * R, Y + Math.sin(g) * R); } c.closePath(); c.fillStyle = q; c.fill(); } }
    c.restore();
  }

  /** La Street en 3D : la scène est dessinée dessous, ce calque ne porte que les textes. */
  function render3D() {
    const p = fs[0]; if (!view.render({ fs, proj, cam, cine, time, frame: frameNo, shake, white, stop, slow, still: paused, mood: street.mood, items: street.items, pools: street.pools, storm: street.storm, weapon: street.weapon, fx: FX.list(), hurt: p && p.st === 'hurt' })) return false;
    ctx.clearRect(0, 0, VW, H); FX.drawText(ctx, view.project); hud(ctx); return true;
  }
  function render() {
    const s = cv.width / VW, sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (vs) { drawVs(ctx); return; }
    if (view) { if (render3D()) return; view = null; window.CFStreet3D.disable(); }
    ctx.save(); ctx.translate(sx, sy); cam.lite = lite; if (street) cam.mood = street.mood; ST.draw(ctx, cam, time);
    if (cine) { ctx.fillStyle = `rgba(8,2,26,${clamp(cine.t / 8, 0, 1) * .74})`; ctx.fillRect(-20, -20, VW + 40, H + 40); rays(ctx, cine); }
    ctx.save(); ctx.translate(VW / 2, G); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -G);
    if (street) street.drawBack(ctx);
    const order = fs.slice().sort((a, b) => (a.st === 'ko' || a.st === 'down' ? -1 : 0) - (b.st === 'ko' || b.st === 'down' ? -1 : 0) || (a.st === 'atk' || a.st === 'super' ? 1 : 0) - (b.st === 'atk' || b.st === 'super' ? 1 : 0)); for (const f of order) drawFighter(ctx, f);
    for (const p of proj) { p.y = G + p.wy; FX.drawProj(ctx, p, time); } FX.draw(ctx); if (street) street.drawFront(ctx); ctx.restore();
    if (street) window.CFCity.weather(ctx, stage, street.mood, time); ctx.restore();
    if (white > 0) { ctx.globalAlpha = Math.min(1, white); ctx.fillStyle = whiteCol; ctx.fillRect(0, 0, VW, H); ctx.globalAlpha = 1; }
    hud(ctx);
  }
  function rays(c, q) { const x = (q.f.x - cam.x) * cam.z + VW / 2, y = G - (G - (G + q.f.y - q.f.h * .55)) * cam.z; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(q.t * .02); c.fillStyle = q.f.f.col; c.globalAlpha = .17; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, w = .05 + (i % 3) * .035; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * 760, Math.sin(a - w) * 760); c.lineTo(Math.cos(a + w) * 760, Math.sin(a + w) * 760); c.fill(); } c.restore(); FX.bloom(c, x, y, 210, q.f.f.col, .8); }

  // ── Affichage tête haute ───────────────────────────────────────
  function txt(c, s, x, y, size, col, al = 'center', out = .22) { c.font = `${size}px Bangers,Impact,sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (out) { c.lineWidth = Math.max(2.4, size * out); c.strokeStyle = INK; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
  function face(id, w) { const k = id + w; if (!portraits[k]) { const p = document.createElement('canvas'); p.width = p.height = Math.round(w * 2.4); const c = p.getContext('2d'), g = c.createLinearGradient(0, 0, 0, p.height); g.addColorStop(0, F[id].col); g.addColorStop(1, '#1a0b33'); c.fillStyle = g; c.fillRect(0, 0, p.width, p.height); FT.portrait(p, id, { bust: 1, keep: 1, zoom: p.height / 74 }); portraits[k] = p; } return portraits[k]; }
  function bar(c, x, y, w, h, k, gh, f, flip) {
    const sl = 9, sh = (a, b) => { c.beginPath(); if (!flip) { c.moveTo(x + a, y); c.lineTo(x + b + sl, y); c.lineTo(x + b, y + h); c.lineTo(x + a, y + h); } else { c.moveTo(x + w - a, y); c.lineTo(x + w - b - sl, y); c.lineTo(x + w - b, y + h); c.lineTo(x + w - a, y + h); } c.closePath(); };
    sh(0, w); c.fillStyle = 'rgba(12,4,28,.82)'; c.fill(); c.strokeStyle = '#fff3d0'; c.lineWidth = 2; c.stroke(); if (gh > .003) { sh(2, 2 + (w - 4) * gh); c.fillStyle = '#ff4a3d'; c.fill(); }
    if (k > .003) { sh(2, 2 + (w - 4) * k); const g = c.createLinearGradient(0, y, 0, y + h), lo = k < .28; g.addColorStop(0, lo ? '#ffb25a' : '#d6ff6a'); g.addColorStop(.5, lo ? '#f0502a' : '#3fd15a'); g.addColorStop(1, lo ? '#9c1c1c' : '#118a4a'); c.fillStyle = g; c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(flip ? x + w - 4 - (w - 8) * k : x + 4, y + 2.4, (w - 8) * k, 2.2); if (lo && time * 4 % 1 < .5) { sh(2, 2 + (w - 4) * k); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); } }
  }
  function side(c, f, flip) {
    const w = 206, x = flip ? VW - 60 - w : 60, k = clamp(f.hp / f.max, 0, 1); bar(c, x, 15, w, 15, k, clamp(f.ghost / f.max, 0, 1), f, flip);
    const px = flip ? VW - 58 : 8; c.save(); c.beginPath(); c.roundRect(px, 7, 50, 50, 10); c.fillStyle = INK; c.fill(); c.clip(); c.save(); if (flip) { c.translate(px + 50, 7); c.scale(-1, 1); c.drawImage(face(f.id, 50), 0, 0, 50, 50); } else c.drawImage(face(f.id, 50), px, 7, 50, 50); c.restore(); if (f.st === 'ko') { c.fillStyle = 'rgba(90,0,20,.6)'; c.fillRect(px, 7, 50, 50); } c.restore(); c.beginPath(); c.roundRect(px, 7, 50, 50, 10); c.strokeStyle = f.f.col; c.lineWidth = 2.6; c.stroke();
    txt(c, tl(f.name).toUpperCase(), flip ? VW - 64 : 64, 40, 13.5, '#fff', flip ? 'right' : 'left'); if (round && !training()) for (let i = 0; i < round.best; i++) { const X = flip ? VW - 72 - w + 12 + i * 15 : 60 + w - i * 15; c.beginPath(); c.arc(X, 40, 5, 0, TAU); c.fillStyle = round.wins[f.side] > i ? '#ffd54a' : 'rgba(10,4,24,.7)'; c.fill(); c.strokeStyle = '#fff3d0'; c.lineWidth = 1.6; c.stroke(); }
    meter(c, f, flip);
  }
  function meter(c, f, flip) { const w = 142, x = flip ? VW - 64 - w : 64, k = f.meter / 100, full = k >= 1; c.beginPath(); c.roundRect(x, 51, w, 7, 3.5); c.fillStyle = 'rgba(12,4,28,.82)'; c.fill(); if (k > .02) { c.beginPath(); c.roundRect(flip ? x + w - w * k : x, 51, w * k, 7, 3.5); const g = c.createLinearGradient(x, 0, x + w, 0); if (full) for (let i = 0; i < 5; i++) g.addColorStop(i / 4, `hsl(${(time * 260 + i * 60) % 360},100%,62%)`); else { g.addColorStop(0, '#7c3aed'); g.addColorStop(1, '#38bdf8'); } c.fillStyle = g; c.fill(); } c.strokeStyle = 'rgba(255,243,208,.75)'; c.lineWidth = 1.3; c.beginPath(); c.roundRect(x, 51, w, 7, 3.5); for (const u of [1, 2]) { c.moveTo(x + w * u / 3, 51); c.lineTo(x + w * u / 3, 58); } c.stroke(); }
  function hud(c) {
    if (street) street.hud(c, { txt, bar, face, meter }); else {
      side(c, fs[0], false); side(c, fs[1], true); const t = Math.ceil(round.timer / 60), lo = t <= 10 && !training(); c.beginPath(); c.moveTo(VW / 2 - 28, 8); c.lineTo(VW / 2 + 28, 8); c.lineTo(VW / 2 + 19, 42); c.lineTo(VW / 2 - 19, 42); c.closePath(); c.fillStyle = 'rgba(18,6,42,.92)'; c.fill(); c.strokeStyle = lo ? '#ff4a3d' : '#ffd54a'; c.lineWidth = 2.6; c.stroke(); txt(c, training() ? '∞' : String(t), VW / 2, 26, 25, lo ? '#ff6a5a' : '#fff');
      if (round.st === 'count') { const n = 3 - Math.floor(round.t / 40), u = (round.t % 40) / 40, s = 118 * (u < .2 ? 2.1 - u * 5.5 : 1); c.save(); c.globalAlpha = u > .8 ? (1 - u) * 5 : 1; txt(c, `ROUND ${round.n}`, VW / 2, 82, 28, '#fff'); c.translate(VW / 2, 162); c.scale(s / 118, s / 118); txt(c, String(Math.max(1, n)), 0, 0, 96, '#ffd54a', 'center', .13); c.restore(); }
    }
    for (const f of [fs[0], fs[1]]) if (f && f.combo > 1 && f.comboT > 0 && (!street || f.side === 0)) { const fl = f.side === 1, X = fl ? VW - 26 : 26, s = f.comboT > 46 ? 1.45 - (52 - f.comboT) * .07 : 1; c.save(); c.translate(X, mode === 'tutorial' ? 182 : 116); c.rotate(fl ? .06 : -.06); c.scale(s, s); txt(c, `${f.combo}`, fl ? -52 : 0, 0, 44, f.combo > 5 ? '#ff5a3d' : '#ffd54a', fl ? 'right' : 'left'); txt(c, tl('COUPS'), fl ? 0 : 50, 5, 18, '#fff', fl ? 'right' : 'left'); c.restore(); }
    chain(c, fs[0]);
    if (finName) { const u = finName.t / 66, k = finName.t < 8 ? 2.4 - finName.t * .175 : 1; c.save(); c.globalAlpha = u > .75 ? (1 - u) * 4 : 1; c.translate(VW / 2, mode === 'tutorial' ? 176 : 138); c.rotate(-.05); c.scale(k, k); txt(c, finName.txt, 0, 0, 46, finName.col, 'center', .2); c.restore(); }
    for (const n of notes) { const u = n.t / 62, X = n.side ? VW - 24 : 24, o = u < .12 ? (1 - u / .12) * 150 : 0; c.save(); c.globalAlpha = u > .75 ? (1 - u) * 4 : 1; txt(c, n.txt, X + (n.side ? o : -o), 78, 19, '#ffe9a8', n.side ? 'right' : 'left'); c.restore(); }
    for (const s of say) { const u = s.t / s.dur, k = s.t < 7 ? 2.6 - s.t * .23 : 1; c.save(); c.globalAlpha = u > .78 ? (1 - u) / .22 : 1; c.translate(VW / 2, 150); c.rotate(-.045); c.scale(k, k); txt(c, s.txt, 0, 0, s.size, s.col, 'center', .16); c.restore(); }
    if (cine) cutin(c);
  }
  // Pastilles aux couleurs des boutons : on lit l'enchaînement comme on le tape
  const CHIP = { L: ['#22b455', 'BEC'], H: ['#2a9be0', 'AILE'], K: ['#ee5570', 'PATTE'] };
  function chip(c, l, x, y, r, on) { c.save(); c.globalAlpha = on ? 1 : .55; c.beginPath(); c.roundRect(x - r * 1.75, y - r, r * 3.5, r * 2, r); c.fillStyle = on ? CHIP[l][0] : 'rgba(18,6,42,.85)'; c.fill(); c.lineWidth = 2; c.strokeStyle = on ? '#fff' : CHIP[l][0]; c.stroke(); txt(c, tl(CHIP[l][1]), x, y + .5, r * 1.25, '#fff', 'center', 0); c.restore(); }
  /** Sous l'action : ce qu'on vient de taper, et ce que ça peut devenir. */
  function chain(c, f) {
    if (!human(f) || f.st === 'ko') return; const y = 341, sh = f.shown && frameNo - f.shown.t < 40 ? f.shown.s : '', s = sh || (frameNo - f.chainT < CHAIN ? f.chain : ''); if (!s) return; const next = sh ? [] : COMBOS.filter(q => q.seq && q.seq.startsWith(s) && q.seq !== s), two = s.length === 2;
    const wide = two ? next.length * 104 : 0, W = s.length * 44 + wide; let x = VW / 2 - W / 2 + 20; for (const l of s) { chip(c, l, x, y, 10, true); x += 44; } if (two) for (const q of next) { x += 4; chip(c, q.seq[2], x, y, 9, time * 4 % 1 < .6); txt(c, tl(q.name), x + 19, y, 12, '#ffe9a8', 'left'); x += 100; }
  }
  /** Bandeau du coup fatal : portrait qui traverse l'écran. */
  function cutin(c) {
    const q = cine, f = q.f, u = q.t / q.dur, fl = f.side === 1 || f.face < 0, e = u < .22 ? A.e3(u / .22) : u > .84 ? 1 + (u - .84) * 5 : 1; c.save(); const y = 78, h = 96; c.beginPath(); c.moveTo(0, y + 14); c.lineTo(VW, y - 14); c.lineTo(VW, y + h - 14); c.lineTo(0, y + h + 14); c.closePath(); c.clip(); const g = c.createLinearGradient(0, 0, VW, 0); g.addColorStop(fl ? 1 : 0, f.f.col); g.addColorStop(fl ? 0 : 1, '#1a0636'); c.globalAlpha = Math.min(1, u * 9) * (u > .88 ? (1 - u) * 8 : 1); c.fillStyle = g; c.fillRect(0, y - 20, VW, h + 40);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 22; i++) { const Y = y - 10 + i * 5.6, X = ((i * 173 + q.t * 46 * (fl ? -1 : 1)) % 900 + 900) % 900 - 130; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 120, Y - 5); c.stroke(); }
    const s = 168, X = fl ? VW - 30 - s * e * .98 + (1 - e) * 60 : -s + (s + 30) * e; const p = face(f.id, 150); c.save(); c.globalCompositeOperation = 'source-over'; c.translate(X + s / 2, y + h / 2); if (fl) c.scale(-1, 1); c.beginPath(); c.arc(0, 0, s / 2, 0, TAU); c.clip(); c.drawImage(p, -s / 2, -s / 2, s, s); c.restore(); c.restore();
    c.save(); c.globalAlpha = u > .88 ? (1 - u) * 8 : 1; txt(c, q.txt, VW / 2 + (fl ? -60 : 74) + (1 - Math.min(1, u * 5)) * (fl ? -300 : 300), y + h / 2, 41, '#fff', 'center', .2); c.restore();
  }
  function drawVs(c) {
    const t = vs.t, a = fs[0], b = fs[1], k = A.e3(clamp(t / 16, 0, 1)), out = t > 116 ? (t - 116) / 12 : 0; c.fillStyle = '#0d0520'; c.fillRect(0, 0, VW, H);
    for (const [f, d] of [[a, 0], [b, 1]]) { c.save(); c.beginPath(); if (!d) { c.moveTo(-10, -10); c.lineTo(VW / 2 + 62, -10); c.lineTo(VW / 2 - 62, H + 10); c.lineTo(-10, H + 10); } else { c.moveTo(VW / 2 + 68, -10); c.lineTo(VW + 10, -10); c.lineTo(VW + 10, H + 10); c.lineTo(VW / 2 - 56, H + 10); } c.closePath(); c.clip(); const o = (1 - k + out * 1.2) * 380 * (d ? 1 : -1); c.translate(o, 0); const g = c.createLinearGradient(d ? VW : 0, 0, VW / 2, H); g.addColorStop(0, f.f.col); g.addColorStop(1, '#1d0a3f'); c.fillStyle = g; c.fillRect(-20, -10, VW + 40, H + 20); c.globalAlpha = .22; c.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const X = ((i * 97 + t * 15 * (d ? -1 : 1)) % 800 + 800) % 800 - 90; c.beginPath(); c.moveTo(X, -10); c.lineTo(X + 14, -10); c.lineTo(X - 116, H + 10); c.lineTo(X - 130, H + 10); c.fill(); } c.globalAlpha = 1; const s = 330, p = big2(f.id); c.save(); c.translate(d ? 482 : 158, 199 + Math.sin(t * .07 + d) * 3); if (d) c.scale(-1, 1); c.drawImage(p, -s / 2, -s / 2, s, s); c.restore(); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * (1 - out); const L = [VW / 2 + 65, -10]; for (let i = 1; i < 10; i++) L.push(VW / 2 + 65 - i * 12.7 + rnd(-7, 7), -10 + i * 38); L.push(VW / 2 - 62, H + 10); window.CFRig.line(c, L, '#ffd54a', 13); window.CFRig.line(c, L, '#fff', 5); c.restore();
    const u = clamp((t - 14) / 9, 0, 1); if (u > 0) { c.save(); c.globalAlpha = u * (1 - out); c.translate(VW / 2, 168); c.rotate(-.1); c.scale(4 - 3 * A.e3(u), 4 - 3 * A.e3(u)); txt(c, 'VS', 0, 0, 104, '#ffd54a', 'center', .13); c.restore(); }
    c.save(); c.globalAlpha = 1 - out; for (const [f, d] of [[a, 0], [b, 1]]) { const v = A.e3(clamp((t - 24 - d * 6) / 14, 0, 1)), X = d ? VW - 22 + (1 - v) * 320 : 22 - (1 - v) * 320; txt(c, tl(f.name).toUpperCase(), X, 304, 38, '#fff', d ? 'right' : 'left'); txt(c, tl(f.f.title), X, 332, 16, '#ffe9a8', d ? 'right' : 'left'); } c.restore(); if (t < 8) { c.globalAlpha = 1 - t / 8; c.fillStyle = '#fff'; c.fillRect(0, 0, VW, H); c.globalAlpha = 1; }
  }
  function big2(id) { const k = 'B' + id; if (!portraits[k]) { const p = document.createElement('canvas'); p.width = p.height = Math.round(330 * Math.min(2, res)); FT.portrait(p, id, { bust: 1, zoom: p.height / 128 }); portraits[k] = p; } return portraits[k]; }

  // ── Boucle ─────────────────────────────────────────────────────
  // Finesse d'image : mémorisée d'un combat à l'autre, réglée sur la fluidité réelle
  let lite = false, cap = 2, measured = 0, locked = false, sumD = 0, nD = 0, ref = 0, tries = 0;
  function tune(d) {
    if (locked || nD === 0 && measured++ < 8) return; sumD += d; if (++nD < 40 && (sumD < 650 || nD < 6)) return; const avg = sumD / nD; sumD = nD = 0; measured = 0;
    if (avg < 21) return; if (!tries) ref = avg;
    // Écran bridé à 30 images/s (économie d'énergie) : alléger ne change rien, on rétablit
    if (tries === 3 && Math.abs(avg - 33.4) < 2 && Math.abs(ref - 33.4) < 2) { lite = false; cap = 2; locked = true; res = res0; fit(); return; }
    tries++; if (!lite) lite = true; else if (res > .85) { cap = res = Math.max(.85, res - .3); fit(); } else locked = true;
  }
  let res0 = 1.5;
  function frame(ts) {
    if (!running) return; raf = requestAnimationFrame(frame); let d = ts - (last || ts); last = ts; if (paused) return; if (d > 250) { d = DT; acc = 0; clearInput(); }
    if (!view) tune(d);
    if (slowT > 0) { slowT--; if (!slowT) slow = 1; } acc = Math.min(acc + d * slow, DT * 4); let n = 0;
    try { while (acc >= DT && n++ < 4) { acc -= DT; step(); if (!running) return; } render(); } catch (e) { acc = 0; faults++; if (faults < 6) console.error('[ChickenArena]', e); }
  }
  function fit() { cv.width = Math.round(VW * res); cv.height = Math.round(H * res); }

  const kd = e => onKey(e, true), ku = e => onKey(e, false), away = () => { clearInput(); last = 0; acc = 0; };
  const api = window.ChickenArena = {
    start(o) {
      if (running) this.stop(); opts = o; mode = o.mode || 'duel'; cv = o.canvas; ctx = cv.getContext('2d'); res = o.res || clamp((window.devicePixelRatio || 1) * Math.min(1, (cv.clientWidth || 640) / 640) * .95, 1.15, 2); res0 = res; if (!o.res) res = Math.min(res, cap); fit(); clearInput(); proj = []; FX.clear(); notes = []; say = []; cine = null; finName = null; vs = null; time = 0; frameNo = 0; shake = white = stop = 0; slow = 1; slowT = 0; faults = 0; measured = nD = sumD = 0; acc = 0; last = 0; paused = false; cam = { x: 500, z: 1, lite };
      stage = ST.prepare(mode === 'street' ? 'street' : o.stage || F[o.enemyId].stage || 'ferme', Math.min(res, 1.7)); const pl = make(o.playerId || 'francis', 0, o.player || {});
      if (mode === 'street') { round = null; fs = [pl]; street = window.CFStreet.create({ E, player: pl, lives: o.lives, onEnd: r => { api.stop(); o.onEnd && o.onEnd(r); } }); pl.x = 200; cam.x = VW / 2; view = window.CFStreet3D ? window.CFStreet3D.begin() : null; }
      else { street = null; view = null; fs = [pl, make(o.enemyId, 1, o.enemy || {})]; round = { n: 1, wins: [0, 0], best: o.best || 2, st: 'count', t: 0, timer: 0 }; if (training()) fs.forEach(f => { f.trainRegen = 1; f.trained = 1; }); newRound(true); }
      running = true; addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', away); document.addEventListener('visibilitychange', away); SND.startMusic(mode === 'street' ? 'street' : stage.id); raf = requestAnimationFrame(frame);
    },
    stop() { running = false; if (view) { view = null; window.CFStreet3D.end(); } cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', away); document.removeEventListener('visibilitychange', away); SND.stopMusic(); clearInput(); },
    pause(v) { paused = v; last = 0; clearInput(); }, setTouch(k, v) { if (v && !touch[k]) latch[k] = true; touch[k] = v; }, resetTouch: clearInput,
    /** Réglages d'une leçon du tutoriel. */
    lesson(o) { const [a, b] = fs; b.passive = !o.attacks; b.lesson = !!o.attacks; if (o.meter !== undefined) a.meter = o.meter; if (o.away) { b.x = Math.min(WORLD - 90, a.x + 330); } }, gap: () => fs[1] ? Math.abs(fs[1].x - fs[0].x) : 0, chain: () => fs[0] && frameNo - fs[0].chainT < CHAIN ? fs[0].chain : '', playerMeter: () => fs[0] ? fs[0].meter : 0, heldWeapon: () => street ? street.held() : null, isRunning: () => running, inIntro: () => !!vs,
    _test: { E: () => E, fs: () => fs, round: () => round, cam: () => cam, street: () => street, proj: () => proj, faults: () => faults, frame: () => frameNo, res: () => res, lite: () => lite, view: () => view, setLite(v) { lite = v; locked = true; }, attack(i, id) { return attack(fs[i], id); }, step(n = 1) { for (let i = 0; i < n; i++) step(); render(); }, skip() { vs = null; if (round) { round.st = 'fight'; round.t = 0; } }, setPaused(v) { paused = v; }, fx: () => FX.count() }
  };
  // Accès partagé avec le mode La Street
  const E = { make, set, strike, shoot, big, note, txt, G, VW, H, rnd, get fs() { return fs; }, set fs(v) { fs = v; }, get cam() { return cam; }, get time() { return time; }, get proj() { return proj; }, get stage() { return stage; }, shake(v) { shake = Math.max(shake, v); }, white(v, c) { white = v; whiteCol = c; }, ground, mk, get frame() { return frameNo; } };
})();
