/* ══════════════════════════════════════════════════════════════
   La Street — on descend la rue, la faune arrive avec l'avancée.
     • 1 vie, ou 4 pour les holders · trois ennemis au plus
     • deux coups de bec suffisent, sauf pour les géants
     • armes à ramasser : une pression tire, un appui long déclenche
       les pouvoirs à usage unique (éclair, tempête)
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const { clamp, lerp, TAU, INK, line, ell, pen, ball, lin, poly } = window.CFRig, FX = window.CFFX, F = window.CFFighters.F, SND = window.CFSound;
  const tl = s => window.CFText ? window.CFText(s) : s, KEY = 'flc_streetBest';
  const WEAPONS = {
    pistol: { name: 'PISTOLET', icon: '🔫', ammo: 6, proj: 'balle', cd: 15 }, sword: { name: 'ÉPÉE', icon: '⚔️', ammo: 6, proj: 'epee', cd: 16 }, eggs: { name: 'ŒUFS', icon: '🥚', ammo: 10, proj: 'oeuf', cd: 18 },
    bolt: { name: 'ÉCLAIR', icon: '⚡', ammo: 1, power: 1 }, storm: { name: 'TEMPÊTE', icon: '🌪️', ammo: 1, power: 1 }, corn: { name: 'MAÏS', icon: '🌽', heal: .3 }
  };
  const DROPS = [['', .46], ['corn', .12], ['eggs', .15], ['sword', .13], ['pistol', .07], ['storm', .04], ['bolt', .03]];
  const POOL = [['rat', 24, 5, 1], ['raton', 26, 4, 1], ['chat', 26, 3, 1], ['renard', 28, 3, 2], ['chien', 34, 3, 2], ['singe', 28, 2, 3], ['sanglier', 40, 3, 3]];
  const MOODS = [{ weather: 'clear', moon: true, desc: 'Nuit claire' }, { weather: 'cloudy', moon: true, desc: 'Nuages et lune' }, { weather: 'rain', moon: false, desc: 'Pluie battante' }, { weather: 'storm', moon: false, desc: 'Orage' }];
  const HOLD = 22;
  const roll = (list, k = 1) => { let s = 0; for (const q of list) s += q[k]; let r = Math.random() * s; for (const q of list) if ((r -= q[k]) <= 0) return q; return list[0]; };

  function create({ E, player: p, lives, onEnd }) {
    const S = { lives, killed: 0, tier: 1, nextAt: 40, pools: [], items: [], mood: MOODS[0], weapon: null, hold: 0, cd: 0, storm: null, haz: null, hazT: 0, over: 0, banner: 90, giantAt: 9 };
    const dist = () => E.cam.x - E.VW / 2, foes = () => E.fs.filter(f => f.side === 1 && f.st !== 'ko');
    E.big('LA STREET', '#ff5fa8', 90, 70);

    function spawn() {
      const giant = S.killed >= S.giantAt && !E.fs.some(f => f.giant); let id, hp; if (giant) { S.giantAt = S.killed + 11; id = Math.random() < .5 ? 'gorille' : 'ours'; hp = F[id].hp + S.tier * 16; } else { const q = roll(POOL.filter(x => x[3] <= S.tier + (S.killed > 2 ? 1 : 0)), 2); id = q[0]; hp = q[1] * (1 + Math.min(6, S.tier - 1) * .04); }
      const f = E.make(id, 1, { x: E.cam.x + E.VW / 2 + 70 + Math.random() * 40, hp, pow: Math.min(2.6, .8 + S.tier * .1) * (giant ? 1 : .85), ai: Math.min(.8, .22 + S.tier * .06) }); f.face = -1; f.ai.t = 0; E.fs.push(f);
      if (giant) { E.big(f.name.toUpperCase(), '#ff4a5e', 84, 54); SND.play('ko'); E.shake(12); }
    }
    function drop(x) { const k = roll(DROPS)[0]; if (k) S.items.push({ k, x, y: -60, vy: -5, t: 0 }); }
    function kill(e) { if (e.st !== 'ko') E.strike(p, e, { dmg: 9999, raw: 1, stun: 0, kb: 4, lift: 6, lvl: 'm', mt: 0, big: 1, sup: 1 }); }
    function thunder() { E.white(1, '#dfeaff'); SND.play('zap'); SND.play('boom'); E.shake(22); for (let i = 0; i < 3; i++) FX.bolt(E.cam.x - 220 + i * 210 + Math.random() * 60, -20, E.G, '#8fc0ff'); for (const e of foes()) { FX.bolt(e.x, -20, E.G, '#cfe2ff'); e.inv = 0; kill(e); } }
    function twister(x, d) { S.storm = { x, d, t: 0 }; SND.play('water'); SND.play('boom'); }

    function shootWeapon() {
      const w = S.weapon; if (!w || S.cd > 0 || !{ idle: 1, walk: 1, crouch: 1, block: 1, air: 1 }[p.st]) return; w.ammo--; S.cd = w.cd || 30;
      if (w.id === 'bolt') { E.big('ÉCLAIR !', '#cfe2ff', 60, 60); thunder(); } else if (w.id === 'storm') { E.big('TEMPÊTE !', '#bfe8ff', 60, 60); twister(p.x + 60 * p.face, p.face); }
      else { E.shoot(p, w.proj, { raw: 1, dmg: w.id === 'eggs' ? 46 : w.id === 'sword' ? 58 : 66, y: p.y - p.h * .52 }); SND.play(w.id === 'pistol' ? 'gun' : w.id === 'sword' ? 'slash' : 'shot'); if (w.id === 'pistol') { FX.add({ k: 'flash', x: p.x + 50 * p.face, y: E.G + p.y - p.h * .52, s: 42, col: '#ffcf5a', life: 7 }); p.vx -= 2 * p.face; } p.mv = Object.assign({}, p.f.moves.shot, { su: 3, ac: 5, re: 7, proj: 'x' }); p.fired = true; p.hit = new Set(); E.set(p, 'atk'); p.t = 2; }
      if (w.ammo <= 0) S.weapon = null;
    }

    return Object.assign(S, {
      held: () => S.weapon ? { id: S.weapon.id, name: S.weapon.name, icon: S.weapon.icon, ammo: S.weapon.ammo, power: !!S.weapon.power } : null,
      give(id) { S.weapon = Object.assign({ id }, WEAPONS[id]); },
      input(i) { if (i.super) S.hold++; else S.hold = 0; const w = S.weapon; if (w) { if (w.power ? S.hold === HOLD : S.hold === 1) shootWeapon(); i.super = false; S.spent = 1; } else if (S.spent) { if (!S.hold) S.spent = 0; i.super = false; } },
      step() {
        const c = E.cam, tx = p.x + 60; if (tx > c.x) c.x += Math.min(9, (tx - c.x) * .12); if (S.cd > 0) S.cd--;
        const t = 1 + Math.floor(S.killed / 6); if (t !== S.tier) { S.tier = t; S.mood = MOODS[(t - 1 + (Math.random() * 2 | 0)) % 4]; }
        // C'est l'avancée qui peuple la rue, jamais l'horloge
        const a = foes(); if (dist() >= S.nextAt && a.length < Math.min(3, 1 + Math.ceil(S.tier / 2)) && p.st !== 'ko') { spawn(); S.nextAt = dist() + (Math.random() < .34 ? 20 + Math.random() * 45 : Math.max(130, 300 - S.tier * 20) + Math.random() * 150); }
        a.sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x)).forEach((f, i) => { f.hold = i >= 2 || p.st === 'ko'; });
        // Corps : ils clignotent et s'effacent dès l'impact au sol
        for (const f of E.fs) if (f.st === 'ko' && f !== p) { if (f.landed) { f.gone = (f.gone || 0) + 1; f.fade = f.gone > 14 ? (f.gone % 6 < 3 ? .25 : 1) * (1 - (f.gone - 14) / 30) : 1; if (f.gone === 2) S.pools.push({ x: f.x, r: 0, m: f.w * 1.3 }); if (f.gone > 44) f.dead = 1; } else if (f.t > 160) f.dead = 1; } else if (f !== p && f.x < c.x - 470) f.dead = 1;
        E.fs = E.fs.filter(f => !f.dead); for (const q of S.pools) q.r += (q.m - q.r) * .05; S.pools = S.pools.filter(q => q.x > c.x - 420).slice(-8);
        for (const i of S.items) { i.t++; i.vy += .45; i.y = Math.min(-16, i.y + i.vy); if (Math.abs(i.x - p.x) < 34 && p.y > -70 && i.t > 14 && p.st !== 'ko') { i.got = 1; const w = WEAPONS[i.k]; SND.play('pick'); FX.add({ k: 'ring', x: i.x, y: E.G + i.y, s: 8, e: 60, col: '#ffd54a', w: 7, life: 16 }); E.note(p, `${w.icon} ${tl(w.name)}`); if (w.heal) { p.hp = Math.min(p.max, p.hp + p.max * w.heal); p.ghost = p.hp; } else this.give(i.k); } } S.items = S.items.filter(i => !i.got && i.x > c.x - 400 && i.t < 1500);
        const s = S.storm; if (s) { s.t++; s.x += 6.2 * s.d; E.shake(3); FX.dust(s.x, E.G, 1, '#9fb4d8'); if (s.t % 3 === 0) FX.rocks(s.x, E.G, 1); for (const e of foes()) if (Math.abs(e.x - s.x) < 62) { e.inv = 0; kill(e); e.vy = -13; } if (Math.abs(s.x - c.x) > 480) S.storm = null; }
        // Colères du ciel : seulement par gros temps, annoncées, espacées
        S.hazT++; if (S.haz) { S.haz.t++; if (S.haz.t === 60) { S.haz.k === 'bolt' ? thunder() : twister(c.x - 400, 1); S.haz = null; } } else if (S.hazT > 1500 && !S.mood.moon && a.length > 1 && Math.random() < .006) { S.hazT = 0; S.haz = { k: Math.random() < .5 ? 'bolt' : 'storm', t: 0 }; E.big(S.haz.k === 'bolt' ? 'ÉCLAIR !' : 'TEMPÊTE !', '#cfe2ff', 62, 58); } if (S.mood.weather === 'storm' && Math.random() < .003) { E.white(.35, '#dfeaff'); SND.play('boom'); }
        if (p.st === 'ko') { S.over++; if (S.over === 1) { S.lives--; E.big(S.lives > 0 ? 'AÏE !' : 'K.O. !', '#ff3b4e', 80, 70); SND.play('coq'); E.shake(18); E.white(.6, '#ff3040'); } if (S.over > 105) { if (S.lives <= 0) { onEnd({ killed: S.killed, metres: Math.round(dist() / 12), tier: S.tier }); return; } S.over = 0; Object.assign(p, { hp: p.max, ghost: p.max, landed: 0, y: -210, vy: 0, vx: 0, inv: 130, jug: 0, mv: null, sup: null, x: clamp(p.x, c.x - 200, c.x + 100) }); E.set(p, 'air'); E.big('DEBOUT !', '#ffd54a', 50, 60); } }
      },
      onKill(d) { if (d === p) return; S.killed++; SND.play('big'); FX.burst(d.f.fx, d.x, E.G + d.y - d.h * .5, 12, d.dir, 1.3); p.meter = Math.min(100, p.meter + 6); drop(d.x); if (d.giant) { drop(d.x + 24); E.white(.6, '#fff'); E.shake(20); } },
      drawBack(c) {
        for (const q of S.pools) { c.fillStyle = 'rgba(122,10,28,.62)'; ell(c, q.x, E.G + 3, q.r, q.r * .2); c.fill(); c.fillStyle = 'rgba(220,60,70,.35)'; ell(c, q.x - q.r * .2, E.G + 2, q.r * .5, q.r * .07); c.fill(); }
        for (const i of S.items) { const y = E.G + i.y - 8 + Math.sin(E.time * 4 + i.x) * 4 * (i.y >= -17 ? 1 : 0); FX.bloom(c, i.x, y, 38 + Math.sin(E.time * 6) * 4, i.k === 'bolt' || i.k === 'storm' ? '#7fc4ff' : '#ffd54a', .85); c.font = '27px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(WEAPONS[i.k].icon, i.x, y); }
      },
      drawFront(c) { const s = S.storm; if (s) { c.save(); c.translate(s.x, E.G); for (let i = 0; i < 15; i++) { const k = i / 14, w = 16 + k * 84, y = -k * 290, o = Math.sin(E.time * 11 + i * .7) * (5 + k * 15); c.beginPath(); c.ellipse(o, y, w, 7 + k * 9, 0, 0, TAU); c.strokeStyle = `rgba(214,232,255,${.62 - k * .25})`; c.lineWidth = 8 - k * 3; c.stroke(); c.beginPath(); c.ellipse(o, y, w, 7 + k * 9, 0, E.time * 18 + i, E.time * 18 + i + 1.8); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); } c.restore(); } },
      hud(c, U) {
        c.save(); c.beginPath(); c.roundRect(8, 7, 50, 50, 10); c.fillStyle = INK; c.fill(); c.clip(); c.drawImage(U.face(p.id, 50), 8, 7, 50, 50); c.restore(); c.beginPath(); c.roundRect(8, 7, 50, 50, 10); c.strokeStyle = p.f.col; c.lineWidth = 2.6; c.stroke(); U.bar(c, 60, 15, 190, 15, clamp(p.hp / p.max, 0, 1), clamp(p.ghost / p.max, 0, 1), p, false); U.meter(c, p, false);
        for (let i = 0; i < S.lives; i++) { const x = 72 + i * 17, y = 41; c.beginPath(); c.moveTo(x, y + 6); c.bezierCurveTo(x - 11, y - 2, x - 5, y - 9, x, y - 3); c.bezierCurveTo(x + 5, y - 9, x + 11, y - 2, x, y + 6); pen(c, '#ff3b5c', 1.8); }
        U.txt(c, String(S.killed), E.VW / 2, 23, 34, '#ffd54a'); U.txt(c, tl('ÉLIMINÉS'), E.VW / 2, 45, 12, '#fff'); U.txt(c, `${Math.round(dist() / 12)} m · ${tl(S.mood.desc)}`, E.VW - 12, 18, 13, '#cfe2ff', 'right');
        const w = S.weapon; if (w) { U.txt(c, `${tl(w.name)} ×${w.ammo}`, E.VW - 12, 38, 18, '#ffd54a', 'right'); U.txt(c, tl(w.power ? 'MAINTENIR ŒUF' : 'touche ŒUF'), E.VW - 12, 54, 11, '#fff', 'right'); if (w.power && S.hold > 0) { c.fillStyle = 'rgba(12,4,28,.8)'; c.fillRect(E.VW - 102, 62, 90, 5); c.fillStyle = '#7fe0ff'; c.fillRect(E.VW - 102, 62, 90 * Math.min(1, S.hold / HOLD), 5); } }
        if (!foes().length && !S.items.length && p.st !== 'ko' && E.time * 2 % 1 < .6) U.txt(c, tl('AVANCE ▶▶'), E.VW - 24, 150, 25, '#ffd54a', 'right');
      }
    });
  }
  window.CFStreet = { create, WEAPONS, livesFor: h => h ? 4 : 1, best() { const v = parseInt(localStorage.getItem(KEY) || '0', 10); return isNaN(v) ? 0 : v; }, save(n) { if (!(n > this.best())) return false; try { localStorage.setItem(KEY, String(n)); } catch { } return true; } };
})();
