/* Sons et musique synthétisés : aucun fichier audio, tout est original. */
(() => {
  'use strict';
  let ac = null, out = null, noise = null, on = true, music = null;
  function init() {
    if (!on) return null; if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    const k = ac.createDynamicsCompressor(); k.connect(ac.destination); out = ac.createGain(); out.gain.value = .5; out.connect(k);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return ac;
  }
  function tone(type, f0, f1, dur, vol, at = 0, dst) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(dst || out); o.start(t); o.stop(t + dur + .02); return o; }
  function hiss(f, q, dur, vol, at = 0, type = 'bandpass', f1, dst) { const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + dur); b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(dst || out); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
  /** Cri : voix en dents de scie passée dans deux formants. */
  function cry(notes, f1, f2, vol = .3) { let at = 0; for (const [a, b, d] of notes) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.setValueAtTime(vol, t + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t + d); for (const f of [f1, f2]) { const b2 = ac.createBiquadFilter(); b2.type = 'bandpass'; b2.frequency.value = f; b2.Q.value = 5; o.connect(b2).connect(g); } g.connect(out); o.start(t); o.stop(t + d + .02); at += d * .92; } }
  const S = {
    whoosh: () => hiss(700, 1.1, .16, .2, 0, 'bandpass', 2600), hit: () => { hiss(1500, .7, .08, .5); tone('square', 210, 60, .1, .32); }, big: () => { hiss(900, .5, .17, .75, 0, 'lowpass', 160); tone('sine', 170, 36, .28, .9); tone('square', 120, 42, .12, .3); },
    block: () => { tone('triangle', 900, 420, .08, .28); hiss(3000, 2, .05, .2); }, slash: () => { hiss(4200, 1.6, .13, .38, 0, 'bandpass', 1100); }, bong: () => { tone('sine', 620, 590, .7, .5); tone('sine', 1480, 1440, .5, .26); tone('triangle', 240, 110, .16, .5); },
    jump: () => tone('sine', 260, 540, .12, .16), land: () => hiss(300, .7, .1, .3, 0, 'lowpass'), boom: () => { hiss(700, .4, .55, 1, 0, 'lowpass', 60); tone('sine', 120, 26, .5, 1); }, shot: () => { tone('square', 700, 240, .1, .16); hiss(2200, 1, .08, .22); }, gun: () => { hiss(2600, .5, .14, .9, 0, 'lowpass', 200); tone('square', 240, 50, .1, .5); },
    zap: () => { hiss(5200, .7, .3, .55, 0, 'highpass', 900); tone('sawtooth', 1200, 60, .3, .36); }, fire: () => hiss(500, .6, .5, .5, 0, 'bandpass', 1500), water: () => hiss(1200, .8, .34, .5, 0, 'bandpass', 500), pick: () => { tone('square', 660, 660, .07, .15); tone('square', 990, 990, .14, .15, .07); }, ready: () => { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .12, .2, i * .05)); },
    count: () => tone('square', 440, 440, .13, .2), go: () => { tone('square', 880, 880, .3, .24); tone('sawtooth', 440, 440, .3, .14); }, super: () => { tone('sawtooth', 90, 760, .55, .34); hiss(400, .6, .55, .4, 0, 'bandpass', 4200); }, ko: () => { S.boom(); tone('sawtooth', 420, 60, .9, .3, .05); }, move: () => tone('triangle', 420, 560, .06, .14),
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { tone('square', f, f, .15, .13, i * .12); tone('triangle', f / 2, f / 2, .15, .2, i * .12); }), lose: () => [392, 349, 311, 233].forEach((f, i) => tone('triangle', f, f * .97, .3, .24, i * .22)), evolve: () => { for (let i = 0; i < 14; i++) tone('triangle', 260 * Math.pow(1.122, i), 270 * Math.pow(1.122, i), .2, .15, i * .11); hiss(300, .8, 1.7, .3, 0, 'bandpass', 6000); },
    coq: () => cry([[520, 640, .13], [640, 700, .11], [760, 1000, .22], [940, 520, .42]], 1150, 2500, .5), chat: () => cry([[480, 820, .16], [820, 420, .28]], 1000, 2700, .4), chien: () => { cry([[330, 170, .13]], 700, 1500, .8); setTimeout(() => ac && on && cry([[310, 150, .16]], 700, 1500, .8), 170); }, lapin: () => cry([[900, 1500, .09], [1200, 1800, .1], [1500, 1000, .16]], 1500, 3200, .32), croco: () => { cry([[120, 70, .5]], 420, 1100, .9); ac && hiss(500, .8, .5, .4, .05, 'bandpass', 160); }, taureau: () => cry([[150, 210, .18], [210, 170, .4], [160, 90, .3]], 500, 1050, .9), singe: () => cry([[420, 640, .09], [440, 700, .09], [480, 860, .1], [600, 1100, .16]], 900, 2200, .4), elephant: () => cry([[300, 620, .2], [640, 560, .4], [560, 340, .25]], 900, 1900, .55), chef: () => cry([[190, 240, .12], [230, 150, .24]], 600, 1200, .6), rat: () => cry([[1100, 1600, .07], [1500, 1000, .1]], 1900, 3400, .25)
  };
  const play = n => { if (!on || !init() || !S[n]) return; try { S[n](); } catch { } };

  // ── Musique : boucle de combat, tonalité propre à chaque décor ──
  const TUNES = { ferme: [110, 132, 0], toits: [98, 118, 1], casse: [87.3, 126, 2], jungle: [98, 138, 3], savane: [82.4, 128, 3], cuisine: [116.5, 140, 0], trone: [73.4, 124, 1], foire: [130.8, 144, 0], bayou: [77.8, 116, 2], arene: [92.5, 134, 1], street: [82.4, 112, 2] };
  const BASS = [[0, 0, 7, 0, 10, 0, 7, 5], [0, 0, 3, 0, 7, 0, 5, 3], [0, 0, 0, 3, 0, 5, 3, 0], [0, 7, 0, 5, 0, 7, 10, 7]], LEAD = [[12, 15, 17, 19, 17, 15, 12, 10], [19, 0, 15, 0, 14, 0, 12, 0], [12, 0, 0, 15, 0, 17, 0, 18], [12, 14, 17, 14, 19, 17, 14, 12]], CHORD = [0, 0, 5, 3, 0, 0, 7, 5];
  function startMusic(id) {
    stopMusic(); if (!on || !init()) return; const [root, bpm, m] = TUNES[id] || TUNES.ferme, g = ac.createGain(); g.gain.value = .2; g.connect(out);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(g); const n = s => root * Math.pow(2, s / 12), st = 60 / bpm / 4; let i = 0, next = ac.currentTime + .06;
    const id2 = setInterval(() => {
      if (!ac || ac.state !== 'running') { next = (ac ? ac.currentTime : 0) + .06; return; }
      if (next < ac.currentTime) next = ac.currentTime + .03;
      while (next < ac.currentTime + .2) { const at = next - ac.currentTime, q = i % 16, bar = (i / 16) | 0, ch = CHORD[bar % 8]; if (q % 4 === 0) tone('sine', 130, 40, .16, .9, at, g); if (q % 8 === 4) hiss(1700, .6, .13, .55, at, 'bandpass', 900, g); if (q % 2 === 0) hiss(8000, 1, .035, q % 4 === 2 ? .3 : .14, at, 'highpass', 0, g); if (q % 2 === 0) tone('sawtooth', n(BASS[m][q / 2] + ch), n(BASS[m][q / 2] + ch), st * 1.7, .42, at, lp); if (bar % 4 > 1 && q % 2 === 0) { const l = LEAD[m][q / 2]; if (l) tone('square', n(l + ch) * 2, n(l + ch) * 2, st * 1.5, .11, at, lp); } i++; next += st; }
    }, 50); music = { id2, g };
  }
  function stopMusic() { if (!music) return; clearInterval(music.id2); try { music.g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + .25); } catch { } music = null; }
  window.CFSound = { play, startMusic, stopMusic, set(v) { on = v; if (!v) stopMusic(); }, unlock: init };
})();
