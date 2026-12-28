/* ══════════════════════════════════════════════════════════════
   Mise en scène 3D de La Street : lit l'état du moteur de combat
   et l'affiche. Aucune règle de jeu ici, le combat reste le même.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const { THREE, TAU, PX, U, Gfx, Parts, Bits, Marks, Bolts, City, MAT2, MATHIT, MATRED, B, make, pose, copyPose, setMat, geoOf, skin, obj, ghostMat, noiseTex, clamp, lerp, rnd, damp, PRE } = window.C3, G0 = 306, H2 = Math.PI / 2;
  const X = x => x * PX, Y = y => (G0 - y) * PX;
  let scene, cam, sun, back, hemi, bulb, ok = false, map = new Map(), ghosts = [], projs = new Map(), items = new Map(), tw, held = null, seen = new WeakSet(), st = {}, last = 0;
  const look = new THREE.Vector3(), v3 = new THREE.Vector3();

  function init(cv) {
    scene = new THREE.Scene(); scene.fog = new THREE.Fog('#2c1f5c', 24, 92); cam = new THREE.PerspectiveCamera(34, 16 / 9, .3, 240);
    hemi = new THREE.HemisphereLight('#a9b4ff', '#6a3a78', 1.35); scene.add(hemi);
    sun = new THREE.DirectionalLight('#fff0da', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const S = sun.shadow.camera; S.left = -9; S.right = 9; S.top = 7; S.bottom = -4; S.near = 1; S.far = 32; sun.shadow.bias = -.002; sun.shadow.normalBias = .1; scene.add(sun, sun.target);
    back = new THREE.DirectionalLight('#ff6fd0', 2.4); scene.add(back, back.target); bulb = new THREE.PointLight('#ffb060', 0, 15, 1.5); scene.add(bulb);
    City.init(scene); Marks.init(scene); Parts.init(scene); Bits.init(scene); Bolts.init(scene); Gfx.init(cv, scene, cam, sun); City.ground.tRefl.value = Gfx.refl.texture; Gfx.onSize = (w, h) => City.ground.uRes.value.set(w, h);
    for (let i = 0; i < 7; i++) { const m = skin(geoOf(window.CFFighters.F.francis), ghostMat()); m.visible = false; m.renderOrder = 4; scene.add(m); ghosts.push({ m, l: 0 }); }
    twister(); ok = true;
  }
  function twister() {
    tw = new THREE.Group(); const L = r => new THREE.LatheGeometry(Array.from({ length: 13 }, (_, i) => new THREE.Vector2(r * (.25 + Math.pow(i / 12, 1.3) * 1.5), i / 12 * 7.5)), 26); for (const [r, s] of [[1, 1], [.68, 1.7]]) { const m = new THREE.Mesh(L(r), new THREE.ShaderMaterial({ ...PRE, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, tN: { value: noiseTex }, s: { value: s } }, vertexShader: 'varying vec2 vU;varying float vR;uniform float uTime;void main(){vU=uv;vec3 p=position;p.x+=sin(uTime*5.+p.y*.9)*.12*p.y;p.z+=cos(uTime*4.+p.y*.8)*.08*p.y;vec3 n=normalize(normalMatrix*normal);vR=abs(n.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform sampler2D tN;uniform float uTime,s;varying vec2 vU;varying float vR;void main(){float n=texture2D(tN,vec2(vU.x*2.-uTime*1.1*s+vU.y*1.5,vU.y*1.6-uTime*.35)).r;float a=smoothstep(.38,.72,n)*(1.-vR*.45)*smoothstep(1.,.8,vU.y);gl_FragColor=vec4(vec3(.62,.78,1.15)*a*1.1,a*.62);}' })); m.frustumCulled = false; m.renderOrder = 5; tw.add(m); } tw.visible = false; scene.add(tw);
  }

  // ── Combattants ────────────────────────────────────────────────
  let side = 0;
  function fighter(f, s, dt, dim) {
    let R = map.get(f); if (!R) { R = make(f.f); R.userData.z = f.side ? [-.42, .38, -.1][side++ % 3] : 0; R.userData.rot = f.face > 0 ? -.3 : -Math.PI + .3; map.set(f, R); scene.add(R); }
    const u = R.userData, k = f.f.scale * f.size * PX, p = f.pose, busy = f.st === 'atk' || f.st === 'super', al = f.fade === undefined ? 1 : f.fade; u.live = 1;
    R.visible = !(f.hidden && f.st === 'atk') && al > .3 && !(f.inv > 0 && !busy && s.frame % 6 < 3); if (!R.visible) return;
    pose(R, p, { time: s.time + f.side, sway: f.sway });
    // Pirouettes : le facteur d'écrasement de la 2D devient un vrai tour sur soi
    const yaw = clamp(p.yaw === undefined ? 1 : p.yaw, -1, 1); if (yaw < .98) { const a = Math.acos(yaw); if (u.py === undefined) { u.py = 0; u.pa = 0; } const d = a - u.pa; u.sg = d > .001 ? 1 : d < -.001 ? -1 : u.sg || 1; u.py = u.sg > 0 ? a : TAU - a; u.pa = a; } else { u.py = undefined; }
    const th = busy ? .14 : .34, want = f.face > 0 ? -th : -Math.PI + th; u.rot = damp(u.rot, want, busy ? 16 : 11, dt); R.rotation.y = u.rot + (u.py || 0);
    u.z3 = damp(u.z3 ?? u.z, busy || f.st === 'hurt' ? u.z * .4 : u.z, 7, dt); R.position.set(X(f.x), (-f.y + (f.hopY || 0)) * PX, u.z3); R.scale.set(k, k * (p.q || 1), k);
    const S = f.f.spec, hx = p.hx * S.leg, hy = S.leg * .97 * (1 - p.c) + (p.pivot || 0), lift = f.liftV / f.f.scale; u.body.position.set(hx, hy + lift, 0); u.body.rotation.z = -p.r; u.m.position.set(-hx, -hy, 0);
    setMat(R, f.flash > 4 ? MATHIT : f.flash > 0 ? MATRED : MAT2);
    const cx = X(f.x), h = f.h * PX, y = -f.y * PX, col = f.f.col; Marks.put('shadow', cx, .035, R.position.z + .1, f.w * 1.9 * PX * clamp(1 + f.y / 260, .45, 1), .42 * f.w / 30, 0, 1, '#000', 1, 1);
    if (f.id === 'phenix' || (f.side === 0 && f.meter >= 100) || f.st === 'super') { Marks.put('glow', cx, y + h * .5, -1, h * .9, h * .9, 0, 0, col, f.st === 'super' ? 1.5 : .42 + Math.sin(s.time * 9) * .06, 1); if (Math.random() < .4) Parts.emit(cx + rnd(-.4, .4), y + rnd(.1, h), rnd(-.4, .4), 0, rnd(.8, 2), 0, .7, .16, f.id === 'phenix' ? '#ff7a1e' : col, 2.6, -1); }
    if (f.giant && !f.fade) Marks.put('glow', cx, .06, 0, h * .55, h * .28, 0, 1, '#ff2a3a', .7, 1);
    if (f.side === 0) hand(R, s.weapon, s.time); swoosh(f, R.position.z);
  }
  /** L'arme ramassée tient dans l'aile. */
  function hand(R, w, t) {
    const id = w ? w.id : null; if (held && held.id !== id) { held.m.parent && held.m.parent.remove(held.m); held = null; } if (!id) return; const b = R.userData.bones[B.haF]; if (!held) { held = { id, m: obj(id) }; }
    if (held.m.parent !== b) b.add(held.m); held.m.scale.setScalar(id === 'sword' ? 52 : 44); held.m.position.set(id === 'pistol' ? 4 : 2, id === 'eggs' ? 9 : -10, 6); held.m.rotation.set(0, id === 'bolt' || id === 'storm' ? t * 3 : 0, id === 'pistol' ? -H2 : id === 'sword' ? -.35 : Math.PI);
  }
  /** Traînée d'un coup : arc ou trait de lumière le long de la zone d'impact. */
  function swoosh(f, z) {
    if (f.st !== 'atk' || f.mv.proj || f.mv.script) return; const m = f.mv, u = (f.t - m.su + 3) / (m.ac + 8); if (u < 0 || u > 1) return; const k = f.f.scale * f.size, [bx, by, bw, bh] = m.box, d = f.face, a = (1 - u) * .95, col = f.f.col, x0 = X(f.x), y0 = -f.y * PX;
    if (m.id === 'light' || m.id === 'low' || m.id === 'charge') Marks.put('slash', x0 + d * (bx + bw * .52) * k * PX, y0 - (by + bh / 2) * k * PX, z + .5, bw * .85 * k * PX, .5, 0, 0, col, 1.1, a, u);
    else { const low = m.id === 'sweep', cy = (low ? 16 : m.id === 'kick' ? 78 : f.f.spec.height * .5) * k * PX, r = Math.max(bw, 78) * k * PX * 1.18, up = m.id === 'up' || m.id === 'kick'; Marks.put('arc', x0 + d * .1, y0 + cy, low ? z : z + .4, low ? r : r * d, low ? r : r * (up ? -1 : 1), 0, low, col, 1.15, a, u * .3, up ? .36 + u * .5 : .3 + u * .55); }
  }
  function ghost(f) { const R = map.get(f); if (!ok || !R || !R.visible) return; const g = ghosts.reduce((a, b) => a.l < b.l ? a : b); g.m.geometry = geoOf(f.f); copyPose(R, g.m); R.updateMatrixWorld(true); R.userData.m.matrixWorld.decompose(g.m.position, g.m.quaternion, g.m.scale); g.l = .27; g.col = f.f.col; g.m.visible = true; }

  // ── Effets du moteur traduits en 3D (une seule fois chacun) ────
  const V = 1.2;
  function effects(L) {
    for (const o of L) {
      if (o.k === 'txt' || seen.has(o)) continue; seen.add(o); const l = o.life / 60, x = X(o.x || 0), y = Math.max(.05, Y(o.y || 0)), z = rnd(-.2, .5);
      switch (o.k) {
        case 'plume': Bits.add(0, x, y, z, o.vx * V, -o.vy * V, rnd(-2, 2.6), o.col, o.s / 13, l * 1.6); break;
        case 'bit': Parts.emit(x, y, z, o.vx * V, -o.vy * V, rnd(-1.6, 2), l, o.s * .034, o.col, 0, 14); break;
        case 'drop': Parts.emit(x, y, z, o.vx * V, -o.vy * V, rnd(-1, 1.8), l * 1.3, o.s * .055, o.col, 0, 17); break;
        case 'spark': Parts.emit(x, y, z, o.vx * V, -o.vy * V, rnd(-4, 5), l * 1.4, o.s * .045, o.col, 2.6, 7); break;
        case 'star': Marks.add('star', x, y, .75, o.s * .021, o.s * .021, o.r || 0, 0, o.col, 1.05, l * 1.1); break;
        case 'ring': Marks.add('ring', x, y, .5, o.e * PX * 1.05, o.e * PX * 1.05, 0, 0, o.col, .85, l * 1.25); break;
        case 'hex': Marks.add('hex', x, y, .7, o.s * PX * 1.2, o.s * PX * 2, 0, 0, '#7cc8ff', 1.6, l * 1.2); break;
        case 'puff': Parts.emit(x, y, z, o.vx * V, -o.vy * V + .2, rnd(-.7, .9), l * 1.5, o.s * .055, o.col, 0, -.5, 1.8, .3); break;
        case 'fire': Parts.emit(x, y, z, o.vx * V, -o.vy * V, rnd(-1, 1), l * 1.2, o.s * .045, o.col, 3, -2.5); break;
        case 'flash': Marks.add('glow', x, y, .6, o.s * PX * 1.05, o.s * PX * 1.05, 0, 0, o.col, 1.1, l * 1.2); bulb.position.set(x, y + .6, 1.8); bulb.color.set(o.col); st.bulb = Math.min(90, 14 + o.s * .55); break;
        case 'bolt': { const n = o.p.length, bx = X(o.p[n - 2]); Bolts.add(bx, 0); City.light.value = 1; bulb.position.set(bx, 2, 1.6); bulb.color.set('#9fc4ff'); st.bulb = 120; Marks.add('glow', bx, .06, 0, 2.6, 1.4, 0, 1, '#9fc4ff', 2.2, .4); break; }
        case 'slash': Marks.add('slash', x, y, .8, o.s * .024, o.s * .011 * (o.w || 1), -(o.a || 0), 0, o.col, 2.3, l * 1.4); break;
        case 'shock': Marks.add('ring', x, .07, 0, o.s * PX * 1.1, o.s * PX * 1.1, 0, 1, o.col, 2, l * 1.2); break;
        case 'rock': Bits.add(1, x, y, z, o.vx * V, -o.vy * V, rnd(-3, 3), o.col, o.s / 5, l * 1.3); break;
      }
    }
  }
  const TRAIL = { plume: '#ffb46a', carte: '#ff5a6e', boulet: '#ffb03a', couronne: '#ffd23f', feu: '#ff6a14', oeuf: '#ffd54a', epee: '#bcd8ff', balle: '#ffe08a', orbe: '#ffd23f', banane: '#ffe23a', ouaf: '#ffb03a', molosse: '#ffb03a', onde: '#ffc46a', vague: '#5ac8ff' };
  function projectiles(list, t) {
    for (const [p, m] of projs) if (!list.includes(p)) { scene.remove(m); projs.delete(p); }
    for (const p of list) {
      let m = projs.get(p); if (!m) { m = obj(p.k === 'oeuf' ? 'egg' : p.k); projs.set(p, m); scene.add(m); if (p.col && p.k === 'plume') m.scale.setScalar(1.1); } const P = window.CFFX.PROJ[p.k], x = X(p.x), y = -p.wy * PX, d = p.vx < 0 ? -1 : 1; m.position.set(x, y, .15); m.rotation.set(0, d < 0 ? Math.PI : 0, 0);
      if (P.spin) m.rotation.z = -p.t * P.spin; else if (!P.ground) m.rotation.z = Math.atan2(-p.vy, Math.abs(p.vx)); if (P.ground) m.position.y = 0; if (p.k === 'orbe' || p.k === 'couronne') { m.rotation.z = .2; m.rotation.y = t * 9; }
      const c = p.tint || TRAIL[p.k]; if (c) { Marks.put('glow', x, y, .1, P.r * .05, P.r * .05, 0, 0, c, 1, 1); Parts.emit(x - d * .2, y + rnd(-.08, .08), .12, -d * 1.2, rnd(-.3, .5), rnd(-.3, .3), .32, P.r * .016, c, 2.2, 0); } if (p.k === 'balle') Marks.put('slash', x - d * .8, y, .15, 1.5, .16, 0, 0, '#ffe08a', 3, 1, 0); if (P.r > 12) Marks.put('shadow', x, .036, .15, .35, .2, 0, 1, '#000', 1, .8);
    }
  }
  const ICOL = { bolt: '#7fc4ff', storm: '#9fe0ff', corn: '#9dff6a' };
  function pickups(list, t) {
    for (const [i, m] of items) if (!list.includes(i)) { scene.remove(m); items.delete(i); Parts.burst(m.position.x, m.position.y, .2, 16, { v0: 1, v: 5, c: ['#fff', '#ffd54a'], add: 1, s: .17, l: .5, g: 5 }); }
    for (const i of list) { let m = items.get(i); if (!m) { m = obj(i.k); m.scale.setScalar(1.25); items.set(i, m); scene.add(m); } const x = X(i.x), y = -i.y * PX + .42 + Math.sin(t * 3 + i.x) * .09, c = ICOL[i.k] || '#ffd54a'; m.position.set(x, y, .3); m.rotation.set(.15, t * 2.2, i.k === 'sword' ? .7 : 0); Marks.put('glow', x, y, .1, .95, .95, 0, 0, c, .7, 1); Marks.put('ring', x, .05, .3, .9, .9, 0, 1, c, 1.5, 1, (t * .7 + i.x) % 1); Marks.put('glow', x, 1.9, -.1, .3, 2.3, 0, 0, c, .5, 1); }
  }

  // ── Caméra ─────────────────────────────────────────────────────
  function camera(s, dt) {
    const w = Gfx.cw, h = Gfx.ch, k = Math.min(w / 640, h / 360), H = h / k * PX, D = 11.8, p = s.fs[0], cx = X(s.cam.x), face = p ? p.face : 1, foes = s.fs.filter(f => f.side && f.st !== 'ko'); st.yaw = damp(st.yaw ?? 0, clamp((p ? p.vx * .32 : 0) + face * .75, -2.4, 2.4), 1.6, dt); const big = foes.some(f => f.giant) ? 1 : 0; st.big = damp(st.big || 0, big, 1.5, dt); st.cine = damp(st.cine || 0, s.cine ? 1 : 0, s.cine ? 7 : 4, dt); st.punch = damp(st.punch || 0, s.stop > 2 ? 1 : 0, 10, dt);
    const base = 2 * Math.atan(H / 2 / D) * 180 / Math.PI; cam.fov = base * (1 - st.punch * .045 + st.big * .07); const z = s.cam.z - 1, q = st.cine, t = s.time, sh = Math.min(1.2, s.shake * .045);
    v3.set(cx - st.yaw * 1.25, 3.15 + st.big * .3, D - z * 3); look.set(cx + st.yaw * .32, 2.32 + st.big * .28, 0);
    if (q > .01 && s.cine) { st.cf = s.cine.f; st.ct = s.cine.t; } if (q > .01 && st.cf) { const f = st.cf, fx = X(f.x), a = f.face * (.95 - st.ct * .022), fh = f.h * PX; const e = q * q * (3 - 2 * q); v3.lerp(new THREE.Vector3(fx + Math.sin(a) * 5.4, 1.1 - f.y * PX, Math.cos(a) * 5.4), e); look.lerp(new THREE.Vector3(fx + f.face * .4, fh * .62 - f.y * PX, 0), e); cam.fov = lerp(cam.fov, 40, e); }
    v3.x += rnd(-1, 1) * sh * .22 + Math.sin(t * .5) * .05; v3.y += rnd(-1, 1) * sh * .22 + Math.sin(t * .7) * .03; look.y += rnd(-1, 1) * sh * .1; cam.position.copy(v3); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uCX.value = cx; sun.position.set(cx - 4.5, 9.5, 8.5); sun.target.position.set(cx, .8, 0); back.position.set(cx + 6, 6, -9); back.target.position.set(cx, 1, 0); return cx;
  }
  /** Point du moteur → coordonnées de l'image 640 × 360 du HUD. */
  function project(x, y) { const k = Math.min(Gfx.cw / 640, Gfx.ch / 360); v3.set(X(x), Y(y), .4).project(cam); return [320 + v3.x * Gfx.cw / 2 / k, 180 - v3.y * Gfx.ch / 2 / k]; }

  function render(s) {
    if (!ok || Gfx.dead) return false; const now = performance.now(), raw = now - (last || now), dt = Math.min(.05, raw / 1000) * (s.stop > 1 ? .12 : s.slow < 1 ? .4 : 1); last = now; if (Gfx.cv.clientWidth !== Gfx.cw || Gfx.cv.clientHeight !== Gfx.ch) Gfx.resize(); if (raw && !s.still && Gfx.adapt(raw)) return false;
    U.uTime.value = s.time; const cx = camera(s, Math.max(.001, dt)); City.update(cx, cam, s.mood, dt, s.time);
    Marks.begin(dt); for (const R of map.values()) R.userData.live = 0; for (const f of s.fs) fighter(f, s, Math.max(.001, dt)); for (const [f, R] of map) if (!R.userData.live) { if (held && held.m.parent && f.side === 0) { held.m.parent.remove(held.m); held = null; } scene.remove(R); R.userData.m.skeleton.dispose(); map.delete(f); }
    for (const g of ghosts) if (g.l > 0) { g.l -= dt; g.m.visible = g.l > 0; const a = Math.max(0, g.l / .27) * .2; g.m.material.color.set(g.col).multiplyScalar(a); }
    effects(s.fx); projectiles(s.proj, s.time); pickups(s.items, s.time);
    for (const q of s.pools) Marks.put('blood', X(q.x), .025, 0, q.r * PX * 1.15, q.r * PX * .5, 0, 1, '#c8102a', .32, 1, 0, q.x);
    if (City.rain.visible) for (let i = 0; i < 2; i++) if (Math.random() < .5) Marks.add('ring', cx + rnd(-9, 9), .04, rnd(-3, 5), .3, .3, 0, 1, '#8fb0ff', .8, .45);
    tw.visible = !!s.storm; if (s.storm) { const x = X(s.storm.x); tw.position.set(x, 0, 0); Marks.put('glow', x, .06, 0, 2.4, 1.3, 0, 1, '#9fd0ff', 1.2, 1); for (let i = 0; i < 2; i++) { const a = rnd(TAU), r = rnd(.5, 1.7); Parts.emit(x + Math.cos(a) * r, rnd(0, 3), Math.sin(a) * r, -Math.sin(a) * 6, rnd(2, 6), Math.cos(a) * 6, .6, .16, '#cfe4ff', 1.4, -3); } }
    if (s.cine) { const f = s.cine.f, x = X(f.x), y = f.h * .55 * PX - f.y * PX; Marks.put('star', x, y, -2.2, 7, 7, s.cine.t * .025, 0, f.f.col, .55, 1, .15); Marks.put('glow', x, y, -1.5, 2.8, 2.8, 0, 0, f.f.col, 1.3, 1); }
    const q = st.cine; hemi.intensity = lerp(1.35, .5, q); U.uGlow.value = lerp(1, .35, q); sun.intensity = lerp(2.5, 2, q); back.color.set(q > .5 && st.cf ? st.cf.f.col : '#ff6fd0'); back.intensity = lerp(2.4, 3.4, q); scene.fog.far = lerp(92, 40, q);
    st.bulb = damp(st.bulb || 0, 0, 7, dt); bulb.intensity = st.bulb; Marks.end(); Parts.update(dt); Bits.update(dt); Bolts.update(dt); Gfx.hit = damp(Gfx.hit, s.hurt ? 1 : 0, s.hurt ? 14 : 5, dt); Gfx.flash = s.white * .3; Gfx.dark = st.cine * .8;
    Gfx.render([City.floor, Parts.mesh, Marks.mesh, City.rain], City.ground); return true;
  }
  function reset() { for (const R of map.values()) { scene.remove(R); R.userData.m.skeleton.dispose(); } map.clear(); for (const m of projs.values()) scene.remove(m); projs.clear(); for (const m of items.values()) scene.remove(m); items.clear(); held = null; Parts.clear(); Bits.clear(); Marks.clear(); Bolts.clear(); ghosts.forEach(g => { g.l = 0; g.m.visible = false; }); st = {}; last = 0; Gfx.hit = Gfx.flash = Gfx.dark = 0; Gfx.slowT = 0; Gfx.ft = 16; }
  /** Prépare modèles et programmes graphiques pendant l'attente, pour éviter les à-coups en jeu. */
  function warm(ids) {
    const F = window.CFFighters.F; for (const id of ids) geoOf(F[id]); const R = make(F.rat); scene.add(R); pose(R, window.CFRig.P({}), { time: 0, sway: 0 }); R.scale.setScalar(PX); setMat(R, MAT2); const o = obj('egg'); scene.add(o); tw.visible = true; ghosts[0].m.visible = true; City.rain.visible = true;
    cam.position.set(0, 3, 11.8); cam.lookAt(0, 2, 0); Gfx.resize(); City.update(0, cam, { weather: 'rain', moon: true }, .016, 0); City.rain.visible = true; Marks.begin(0); Marks.put('glow', 0, 1, 0, 1, 1, 0, 0, '#fff', 1, 1); Marks.end(); Parts.update(0); Bits.update(0); Bolts.add(0); Bolts.update(.01); for (let i = 0; i < 2; i++) Gfx.render([City.floor, Parts.mesh, Marks.mesh, City.rain], City.ground);
    scene.remove(R, o); R.userData.m.skeleton.dispose(); tw.visible = false; ghosts[0].m.visible = false; Bolts.clear();
  }
  window.CFScene3D = { init, render, reset, project, ghost, warm, get ready() { return ok && !Gfx.dead; }, _: { get scene() { return scene; }, get cam() { return cam; }, Gfx, City } };
})();
