/* Le tutoriel : Francis explique, le joueur fait. Chaque leçon attend le bon geste. */
(() => {
  'use strict';
  const KEY = 'flc_tuto_v1', $ = s => document.querySelector(s), tl = s => window.CFText(s), B = { L: '.rt-peck', H: '.rt-wing', K: '.rt-kick' };
  /* text : ce que dit Francis · show : boutons à faire briller · set : réglages de l'arène
     ok(type, id) : le geste attendu · n : combien de fois */
  const STEPS = [
    { text: 'Salut, moi c’est <b>Francis</b> ! En une minute, je t’apprends à te battre. Fais juste ce que je te dis.', btn: 'C’EST PARTI !' },
    { text: 'Garde ton doigt sur <b>▶</b> pour t’approcher du Coq Noir.', show: () => ['.rt-right'], set: { away: 1, meter: 0 }, poll: () => ChickenArena.gap() < 125 },
    { text: 'Tape <b>BEC</b> : c’est ton coup le plus rapide. Touche-le deux fois !', show: () => [B.L], ok: (t, id) => t === 'hit' && id === 'light', n: 2 },
    { text: 'L’<b>AILE</b> est lente mais très puissante. Essaie !', show: () => [B.H], ok: (t, id) => t === 'hit' && id === 'heavy' },
    { text: 'Le grand secret : <b>les enchaînements</b>. Tape trois fois <b>BEC</b>. Pas besoin d’aller vite.', seq: 'LLL', ok: (t, id) => t === 'combo' && id === 'mitraille', praise: 'WAOUH ! LA MITRAILLETTE !' },
    { text: 'Attention, il attaque ! Garde ton doigt sur <b>◀</b> pour te protéger.', show: () => ['.rt-left'], set: { attacks: 1 }, ok: t => t === 'guard', n: 2 },
    { text: 'Coup double : tape <b>BEC</b> et <b>PATTE</b> en même temps, ou pose le pouce <b>entre les deux</b>. Il coûte un tiers de jauge.', show: () => [B.L, B.K], set: { meter: 40 }, refill: 40, ok: (t, id) => t === 'attack' && id === 'nova', praise: 'SUPERNOVA !' },
    { text: 'Ta jauge est pleine, l’<b>ŒUF</b> clignote : c’est ton coup fatal. Vas-y !', show: () => ['#eggBtn'], set: { meter: 100 }, refill: 100, ok: (t, id) => t === 'attack' && id === 'super', wait: 2600, praise: 'COCORICO !' },
    { text: 'Tu es prêt ! Trois fois <b>AILE</b>, trois fois <b>PATTE</b>… mes autres coups secrets sont dans le carnet <b>📖</b>, à côté de la flèche retour. À toi de jouer !', btn: 'AU COMBAT !' }
  ];
  let on = false, i = 0, count = 0, busy = false, done = null, timer = 0, raf = 0, said = 0, form = 'francis';

  const glow = list => { document.querySelectorAll('.tuto-glow').forEach(e => e.classList.remove('tuto-glow')); for (const s of list) $(s).classList.add('tuto-glow'); };
  function show() {
    const s = STEPS[i]; count = 0; busy = false; said = performance.now(); $('#tuto').classList.remove('good'); $('#tutoText').innerHTML = tl(s.text); $('#tutoNext').classList.toggle('hidden', !s.btn); if (s.btn) $('#tutoNext').textContent = tl(s.btn);
    $('#tutoDots').innerHTML = STEPS.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'on' : ''}"></i>`).join(''); glow(s.show ? s.show() : []); ChickenArena.lesson(s.set || {}); window.CFSound.play('move');
  }
  function next() {
    const s = STEPS[i]; if (busy) return; busy = true; glow([]);
    if (s.btn) { if (++i >= STEPS.length) return finish(); return show(); }
    ChickenArena.lesson({}); $('#tuto').classList.add('good'); $('#tutoText').innerHTML = `<b>${tl(s.praise || 'BRAVO !')}</b>`; window.CFSound.play('ready'); said = performance.now(); clearTimeout(timer); timer = setTimeout(() => { if (on) { i++; show(); } }, s.wait || 1300);
  }
  function finish() { stop(); try { localStorage.setItem(KEY, '1'); } catch { } const f = done; done = null; f && f(); }
  function stop() { on = false; clearTimeout(timer); cancelAnimationFrame(raf); glow([]); $('#tuto').classList.add('hidden'); }

  /** Francis parle : son bec bouge tant que le texte « défile ». */
  function face(now) {
    raf = requestAnimationFrame(face); if (!on) return; const s = STEPS[i], cv = $('#tutoFace'), t = now / 1000, talk = now - said < Math.min(4200, $('#tutoText').textContent.length * 48);
    // Douze dessins par seconde suffisent, et seulement quand il parle ou presque
    if (now - (face.n || 0) > (talk ? 80 : 240) && (face.n = now)) window.CFFighters.portrait(cv, form, { bust: 1, zoom: cv.height / 82, time: t, sway: Math.sin(t * 2) * .1, mood: busy ? 3 : 0, pose: { m: talk ? Math.abs(Math.sin(t * 13)) * .8 : 0, h: Math.sin(t * 2.4) * .07 } });
    if (busy) return; if (s.poll && s.poll()) next(); if (s.refill && ChickenArena.playerMeter() < 33) ChickenArena.lesson({ meter: s.refill });
    if (s.seq) { const got = ChickenArena.chain(), k = s.seq.startsWith(got) ? got.length : 0, sel = B[s.seq[k]]; if (!$(sel).classList.contains('tuto-glow')) glow([sel]); }
  }
  window.CFTuto = {
    seen: () => { try { return !!localStorage.getItem(KEY); } catch { return true; } }, active: () => on, stop, finish, next,
    start(o) { on = true; i = 0; done = o.onDone; form = o.form; $('#tuto').classList.remove('hidden'); cancelAnimationFrame(raf); raf = requestAnimationFrame(face); show(); },
    event(type, id) { if (!on || busy) return; const s = STEPS[i]; if (s.ok && s.ok(type, id) && ++count >= (s.n || 1)) next(); }
  };
})();
