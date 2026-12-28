/* ══════════════════════════════════════════════════════════════
   Les combattants : caractère, statistiques, coups.
   ---------------------------------------------------------------
   su / ac / re  : armement, impact, récupération (en images, 60/s)
   box           : zone touchée [x, y, l, h] depuis le sol, vers l'avant
   lvl           : h haut · m moyen · l bas (à garder accroupi)
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const M = (su, ac, re, dmg, box, o = {}) => Object.assign({ su, ac, re, dmg, box, stun: 16, kb: 4, lift: 0, lvl: 'm', mt: 7 }, o);

  // Socle commun, surchargé par chaque animal.
  const BASE = {
    light:    M(5, 3, 9, 6, [10, -108, 72, 34], { stun: 15, kb: 3, mt: 6 }),
    low:      M(6, 3, 11, 6, [10, -56, 72, 44], { stun: 15, kb: 3, lvl: 'l' }),
    heavy:    M(11, 5, 18, 13, [6, -120, 86, 66], { stun: 21, kb: 7, mt: 11, big: 1 }),
    kick:     M(8, 5, 14, 10, [14, -112, 90, 44], { stun: 18, kb: 6, mt: 9 }),
    up:       M(5, 8, 24, 14, [-4, -190, 66, 160], { stun: 28, kb: 2.6, lift: 10.5, inv: 7, hop: 6.4, name: 'up', mt: 12, big: 1 }),
    flip:     M(11, 14, 18, 16, [0, -120, 74, 110], { stun: 26, kb: 6, lift: 8, hop: 9.6, vx: 5.4, name: 'flip', mt: 12, big: 1 }),
    sweep:    M(8, 10, 19, 12, [-24, -44, 118, 42], { stun: 24, kb: 4, lift: 6.5, lvl: 'l', trip: 1, name: 'sweep', mt: 11 }),
    charge:   M(10, 13, 20, 16, [6, -112, 72, 74], { stun: 26, kb: 11, lift: 4.5, dash: 10.5, name: 'charge', splash: 1, mt: 13, big: 1 }),
    shot:     M(13, 2, 20, 8, null, { proj: 'plume', name: 'shot', mt: 6 }),
    airLight: M(4, 9, 8, 7, [0, -100, 62, 66], { stun: 16, kb: 3.4, air: 1 }),
    airHeavy: M(8, 9, 10, 12, [0, -96, 74, 80], { stun: 20, kb: 5, air: 1, big: 1 }),
    airKick:  M(6, 13, 8, 11, [2, -78, 80, 60], { stun: 20, kb: 6, air: 1, name: 'airKick' }),
    super:    M(34, 70, 26, 0, null, { sup: 1 })
  };
  const kit = o => { const r = {}; for (const k in BASE) r[k] = Object.assign({}, BASE[k], o[k] || {}, { id: k }); return r; };

  const F = {
    // ── Le héros et ses métamorphoses ──
    francis:   { art: 'francis', fam: 'bird', name: 'Francis', title: 'Le Coq', hp: 200, pow: 1, spd: 3.5, jump: 13.2, w: 24, fx: 'plume', col: '#ff9d3a', moves: { shot: { proj: 'plume', count: 3 } }, sup: 'cocorico' },
    valet:     { art: 'valet', fam: 'bird', name: 'Francis', title: 'Coq Valet', hp: 215, pow: 1.1, spd: 3.7, jump: 13.5, w: 24, fx: 'plume', col: '#ff5a6e', moves: { shot: { proj: 'carte', count: 3, dmg: 9 } }, sup: 'cartes' },
    capitaine: { art: 'capitaine', fam: 'bird', name: 'Francis', title: 'Coq Capitaine', hp: 235, pow: 1.2, spd: 3.8, jump: 13.6, w: 24, fx: 'plume', col: '#5aa0ff', moves: { shot: { proj: 'boulet', dmg: 15, su: 15 }, heavy: { dmg: 15 } }, sup: 'bordee' },
    royal:     { art: 'royal', fam: 'bird', name: 'Francis', title: 'Coq Royal', hp: 255, pow: 1.32, spd: 3.9, jump: 13.8, w: 25, fx: 'plume', col: '#ffd23f', moves: { shot: { proj: 'couronne', dmg: 12 } }, sup: 'decret' },
    phenix:    { art: 'phenix', fam: 'bird', name: 'Francis', title: 'Coq Phénix', hp: 280, pow: 1.5, spd: 4.2, jump: 14.4, w: 25, fx: 'braise', col: '#ff7a1e', moves: { shot: { proj: 'feu', dmg: 14 } }, sup: 'phenix' },

    // ── L'échelle ──
    noir:     { art: 'noir', fam: 'bird', name: 'Coq Noir', title: 'Le rival de la basse-cour', stage: 'ferme', hp: 180, pow: .95, spd: 3.3, jump: 13, w: 24, fx: 'plumeN', col: '#7d6bff', moves: {}, sup: 'cocorico', cry: 'coq' },
    chat:     { art: 'chat', fam: 'beast', name: 'Gouttière', title: 'Le matou des toits', stage: 'toits', hp: 175, pow: 1, spd: 4.5, jump: 14.6, w: 21, fx: 'poil', col: '#7dff9a', moves: { light: { su: 4, re: 7 }, heavy: { su: 8, dmg: 12, slash: 1 }, charge: { dash: 13, hop: 5, slash: 1 }, shot: { proj: 'poils' } }, sup: 'griffes', cry: 'chat', scale: .98 },
    chien:    { art: 'chien', fam: 'dog', name: 'Brutus', title: 'Le molosse de la casse', stage: 'casse', hp: 215, pow: 1.12, spd: 3.5, jump: 12.4, w: 29, fx: 'poil', col: '#ffb03a', moves: { heavy: { dmg: 16, box: [10, -118, 98, 56], bite: 1 }, charge: { dash: 11.5, dmg: 18 }, shot: { proj: 'ouaf', su: 12 } }, sup: 'meute', cry: 'chien', scale: 1.02 },
    singe:    { art: 'singe', fam: 'ape', name: 'Banano', title: 'Le gardien du temple', stage: 'jungle', hp: 205, pow: 1.1, spd: 4.2, jump: 15, w: 24, fx: 'poil', col: '#ffe23a', moves: { light: { box: [10, -112, 88, 34] }, heavy: { box: [6, -120, 92, 100], dmg: 15 }, shot: { proj: 'banane' } }, sup: 'tornade', cry: 'singe', scale: 1.02 },
    lapin:    { art: 'lapin', fam: 'beast', name: 'Jab', title: 'Le lapin boxeur de la foire', stage: 'foire', hp: 190, pow: 1.04, spd: 4.7, jump: 16, w: 21, fx: 'poil', col: '#ff8ac0', moves: { light: { su: 4, re: 7, dmg: 5.5 }, kick: { su: 7, box: [14, -116, 100, 46], dmg: 12 }, airKick: { dmg: 13 }, charge: { dash: 12, hop: 6 }, shot: { proj: 'carotte', count: 2 } }, sup: 'carottes', cry: 'lapin', scale: 1 },
    croco:    { art: 'croco', fam: 'dog', name: 'Bayou', title: 'Le croco du marais', stage: 'bayou', hp: 235, pow: 1.13, spd: 3.1, jump: 11.8, w: 31, fx: 'ecaille', col: '#7dffb0', moves: { heavy: { dmg: 17, box: [12, -118, 118, 56], bite: 1 }, sweep: { box: [-60, -48, 170, 46], dmg: 14 }, charge: { dash: 10.5, dmg: 18 }, shot: { proj: 'dentier' } }, sup: 'maree', cry: 'croco', scale: 1.02 },
    taureau:  { art: 'taureau', fam: 'dog', name: 'Matador', title: 'Le taureau de l’arène', stage: 'arene', hp: 262, pow: 1.2, spd: 3.3, jump: 11.4, w: 34, fx: 'poil', col: '#ff5a3a', moves: { heavy: { dmg: 18, box: [10, -134, 104, 70], lift: 6 }, charge: { dash: 13.5, su: 13, dmg: 20, box: [10, -128, 84, 96] }, kick: { dmg: 12 }, shot: { proj: 'onde', su: 15, re: 24 } }, sup: 'encierro', cry: 'taureau', scale: 1.04 },
    elephant: { art: 'elephant', fam: 'elephant', name: 'Tonnerre', title: 'Le colosse de la savane', stage: 'savane', hp: 260, pow: 1.16, spd: 2.35, jump: 10.6, w: 44, fx: 'terre', col: '#9fd0ff', armor: 1, moves: { light: { su: 9, re: 13, box: [26, -176, 122, 46], dmg: 9 }, low: { su: 10, re: 13, box: [26, -96, 112, 60], dmg: 9 }, heavy: { su: 17, re: 22, dmg: 20, box: [20, -170, 120, 150], kb: 10, quake: 1 }, kick: { su: 15, re: 20, dmg: 14, box: [10, -50, 84, 50], lvl: 'l', wave: 1, trip: 1, lift: 5, quake: 1 }, up: { su: 10, hop: 0, box: [10, -230, 96, 190] }, charge: { su: 18, dash: 8.6, dmg: 21, box: [16, -160, 92, 130], armor: 1 }, shot: { proj: 'eau', su: 16, re: 24 }, flip: { su: 16, hop: 7 }, sweep: { su: 14 } }, sup: 'seisme', cry: 'elephant', scale: 1 },
    chef:     { art: 'chef', fam: 'human', name: 'Chef Cocotte', title: "L'humain au tablier", stage: 'cuisine', hp: 268, pow: 1.42, spd: 3.3, jump: 12.6, w: 29, fx: 'sauce', col: '#ff6a3a', moves: { light: { box: [14, -148, 78, 36] }, heavy: { su: 12, dmg: 18, box: [10, -160, 118, 80], bong: 1 }, kick: { box: [14, -134, 100, 48] }, shot: { proj: 'couteau', dmg: 11 }, charge: { box: [10, -140, 104, 90] } }, sup: 'flambee', cry: 'chef', scale: .97 },
    majeste:  { art: 'majeste', fam: 'king', name: 'Coquelin Ier', title: 'Sa Majesté le Coq Royal', stage: 'trone', hp: 268, pow: 1.29, spd: 3.8, jump: 13.6, w: 25, fx: 'plumeO', col: '#ffe27a', moves: { light: { box: [14, -122, 96, 34], dmg: 8 }, heavy: { dmg: 18, box: [8, -140, 112, 90] }, shot: { proj: 'orbe', dmg: 12, count: 1 } }, sup: 'decret', cry: 'coq', scale: 1.14 },

    // ── La faune de La Street ──
    rat:      { art: 'rat', fam: 'beast', name: 'Rat', hp: 30, pow: .7, spd: 3.6, jump: 13, w: 18, fx: 'poil', col: '#c9a0ff', moves: {}, sup: 'griffes', cry: 'rat', street: 1 },
    raton:    { art: 'raton', fam: 'beast', name: 'Raton', hp: 38, pow: .8, spd: 3.3, jump: 12, w: 20, fx: 'poil', col: '#ffd23d', moves: {}, sup: 'griffes', cry: 'chat', street: 1 },
    renard:   { art: 'renard', fam: 'beast', name: 'Renard', hp: 42, pow: .95, spd: 4, jump: 13.5, w: 20, fx: 'poil', col: '#ff8a3a', moves: { heavy: { slash: 1 } }, sup: 'griffes', cry: 'chien', street: 1 },
    sanglier: { art: 'sanglier', fam: 'dog', name: 'Sanglier', hp: 60, pow: 1.1, spd: 3, jump: 10, w: 29, fx: 'poil', col: '#ff6a4a', moves: { charge: { dash: 11 } }, sup: 'meute', cry: 'chien', street: 1 },
    gorille:  { art: 'gorille', fam: 'ape', name: 'Gorille géant', hp: 190, pow: 1.5, spd: 2.7, jump: 11, w: 38, fx: 'poil', col: '#9fb0ff', armor: 1, moves: { heavy: { dmg: 17, su: 15, quake: 1, box: [6, -130, 104, 120] } }, sup: 'seisme', cry: 'singe', street: 1, giant: 1, scale: 1.3 },
    ours:     { art: 'ours', fam: 'beast', name: 'Ours géant', hp: 220, pow: 1.6, spd: 2.5, jump: 10, w: 37, fx: 'poil', col: '#ffb84a', armor: 1, moves: { heavy: { dmg: 18, su: 14, slash: 1, box: [6, -150, 104, 110] } }, sup: 'griffes', cry: 'chien', street: 1, giant: 1, scale: 1.25 }
  };
  for (const id in F) { const f = F[id]; f.id = id; f.scale = f.scale || 1; f.bird = !!window.CFBird.LOOKS[f.art]; f.spec = f.bird ? window.CFBird.SPEC : window.CFBeast.BEASTS[f.art].spec; f.moves = kit(f.moves); f.h = f.spec.height * f.scale; }

  const LADDER = ['noir', 'chat', 'lapin', 'chien', 'singe', 'croco', 'elephant', 'taureau', 'chef', 'majeste'];
  /** Grades du coq : `need` = nombre d'adversaires de l'échelle vaincus. */
  const EVOS = [
    { id: 'francis', need: 0, perk: 'Cocorico fatal' },
    { id: 'valet', need: 4, perk: 'Lancer de cartes tranchantes' },
    { id: 'capitaine', need: 5, perk: 'Boulet de canon et bordée royale' },
    { id: 'royal', need: 7, perk: 'Couronne boomerang et foudre royale' },
    { id: 'phenix', need: 8, perk: 'Boule de feu et envol du phénix' }
  ];

  /** Coups extraordinaires. L bec · H aile · K patte.
      seq : trois touches à la suite (gratuit) · duo : deux touches ensemble (un tiers de jauge). */
  const COMBOS = [
    { id: 'mitraille', seq: 'LLL', name: 'MITRAILLETTE', desc: 'Déluge de coups de bec, puis éjection' },
    { id: 'fusee', seq: 'KKK', name: 'FUSÉE', desc: 'Décollage vertical en deux impacts' },
    { id: 'ouragan', seq: 'HHH', name: 'OURAGAN', desc: 'Toupie dévastatrice qui projette en l’air' },
    { id: 'meteore', seq: 'LKH', name: 'MÉTÉORE', desc: 'Bond au ciel, puis écrasement explosif' },
    { id: 'belier', seq: 'KKL', name: 'BÉLIER', desc: 'Charge foudroyante, tête la première' },
    { id: 'fantome', seq: 'KKH', name: 'COUP FANTÔME', desc: 'Disparaît, puis frappe de tous les côtés' },
    { id: 'omelette', duo: 'LH', cost: 33, name: 'OMELETTE', desc: 'Trois œufs explosifs d’un coup' },
    { id: 'nova', duo: 'LK', cost: 33, name: 'SUPERNOVA', desc: 'Repousse tout, même quand tu te fais frapper' }
  ];

  // ── Tracé d'un combattant ──────────────────────────────────────
  const hipOf = (s, p) => [p.hx * s.leg, -s.leg * .97 * (1 - p.c)];
  /** Dessine un combattant posé en (0,0). st : temps, balancement, humeur… */
  function draw(c, id, p, st) {
    const f = F[id], s = f.spec, k = f.scale * (st.size || 1);
    c.save(); c.scale(k * (st.face || 1) * (p.yaw === undefined ? 1 : Math.abs(p.yaw) < .12 ? .12 * (p.yaw < 0 ? -1 : 1) : p.yaw), k * (p.q || 1));
    st.face = (st.face || 1) * (p.yaw < 0 ? -1 : 1);
    if (st.lift) c.translate(0, -st.lift);
    if (p.r) { const [x, y] = hipOf(s, p); const m = p.pivot === undefined ? 0 : p.pivot; c.translate(x, y - m); c.rotate(p.r); c.translate(-x, -y + m); }
    const j = (f.bird ? window.CFBird : window.CFBeast).draw(c, f.art, p, st);
    c.restore(); return j;
  }
  /** Portrait en pied ou en buste, pour les cartes et le HUD. */
  function portrait(cv, id, o = {}) {
    const f = F[id], c = cv.getContext('2d'), W = cv.width, H = cv.height, p = window.CFRig.P(window.CFAnim.LIB[f.fam].stance);
    if (!o.keep) c.clearRect(0, 0, W, H);
    Object.assign(p, o.pose || {}); c.save();
    if (o.bust) { const z = o.zoom || H / 62; const [hx, hy] = hipOf(f.spec, p), s = f.spec; const X = hx + Math.sin(p.t) * s.torso + (f.bird ? 10 : 6), Y = hy - Math.cos(p.t) * s.torso - s.neck - (f.bird ? 6 : 4) * (s.hs || 1), zz = z / Math.max(1, (s.hs || 1) * .96); c.translate(W / 2, H * .53); if (o.flip) c.scale(-1, 1); c.scale(zz, zz); c.translate(-X, -Y); }
    else { const z = o.zoom || H / (Math.max(f.spec.height, 165) * 1.12); c.translate(W * (o.x || .46), H * .965); if (o.flip) c.scale(-1, 1); c.scale(z, z); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, f.w * 1.8, 6, 0, 0, 7); c.fill(); }
    (f.bird ? window.CFBird : window.CFBeast).draw(c, f.art, p, { time: o.time || 1, sway: o.sway || .08, mood: o.mood || 0, blink: 0, face: o.flip ? -1 : 1 });
    c.restore();
    if (o.silhouette) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = o.silhouette; c.fillRect(0, 0, W, H); c.restore(); }
  }
  window.CFFighters = { F, LADDER, EVOS, COMBOS, draw, portrait, evoFor: n => EVOS.reduce((a, e, i) => n >= e.need ? i : a, 0) };
})();
