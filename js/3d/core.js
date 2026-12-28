/* ══════════════════════════════════════════════════════════════
   La Street en 3D — socle : constructeur de formes et matériaux.
   Techniques reprises du jeu Hormuz : monde courbé, liseré de
   lumière, lueurs, modèles sculptés par le code, aucune image.
   Unités : 50 px du moteur = 1 unité. x = la rue, z = vers nous.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  const THREE = window.THREE, TAU = Math.PI * 2, PX = 1 / 50;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), pick = (a, R = Math.random) => a[R() * a.length | 0];
  function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ── Uniformes communs ──────────────────────────────────────────
  const U = { uTime: { value: 0 }, uCX: { value: 0 }, uBend: { value: .0021 }, uFlip: { value: 1 }, uRim: { value: new THREE.Color(.5, .55, .95) }, uGlow: { value: 1 } };
  // La rue s'incurve au loin, dans les deux sens
  const BEND = 'uniform float uTime,uCX,uBend,uFlip;\nvec3 bend(vec3 w){float d=max(0.,abs(w.x-uCX)-10.);return vec3(0.,-uBend*d*d,0.);}\n';
  const PROJECT = `
  vec4 wp=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  wp=instanceMatrix*wp;
  #endif
  wp=modelMatrix*wp;
  if(uFlip<0.)wp.y=min(wp.y,0.);
  vec4 mvPosition=viewMatrix*vec4(wp.xyz+bend(wp.xyz),1.);
  gl_Position=projectionMatrix*mvPosition;
  `;
  function patch(mat, full) {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND + (full ? 'attribute vec3 aux;varying vec3 vAux;\n' : '')).replace('#include <project_vertex>', PROJECT).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#if defined(USE_SHADOWMAP)\nworldPosition.y*=uFlip;\n#endif\n');
      if (!full) return;
      s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vAux=aux;if(aux.y>0.){transformed.x+=sin(uTime*2.1+position.y*.05+position.x*.3)*aux.y;transformed.z+=cos(uTime*1.7+position.x*.4)*aux.y*.7;}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAux;uniform vec3 uRim;uniform float uGlow;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor.rgb*vAux.x*2.4*uGlow;')
        .replace('#include <opaque_fragment>', `vec3 rn=normal;vec3 rv=normalize(vViewPosition);
          float fr=pow(1.-clamp(dot(rn,rv),0.,1.),3.);
          outgoingLight+=uRim*fr*(.3+vAux.z*.7)*(1.-min(1.,abs(vAux.x)));
          outgoingLight+=vec3(1.,.93,.85)*pow(max(dot(rn,normalize(vec3(-.35,.75,.6)+rv)),0.),40.)*vAux.z*.9;
          outgoingLight=min(max(outgoingLight,vec3(0.)),vec3(30.));
          #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'cf' + (full ? 1 : 0); return mat;
  }
  const L = o => patch(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), true);
  const MAT = L({}), MAT2 = L({ side: THREE.DoubleSide }), MATCITY = L({ color: '#6f74ad' }), MATHIT = L({ side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: .42 }), MATRED = L({ side: THREE.DoubleSide, emissive: 0xff2010, emissiveIntensity: .5 });
  const ghostMat = () => patch(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), false);

  // ── Constructeur : assemble des formes en une seule géométrie ──
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _d = new THREE.Color();
  class Geo {
    constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.b = []; this.bone = -1; }
    /** Les formes suivantes seront portées par cet os. */
    on(i) { this.bone = i; return this; }
    /* o : p position · r rotation · s échelle · top couleur du haut · emit lueur · sway vent · gloss brillance · flat facettes · jit bosselé · paint(x,y,z) couleur par facette */
    add(g, color, o = {}) {
      g = g.index ? g.toNonIndexed() : g.clone();
      if (o.jit) { const a = g.attributes.position, mem = {}, R = o.rng || Math.random; for (let i = 0; i < a.count; i++) { const k = a.getX(i).toFixed(2) + a.getY(i).toFixed(2) + a.getZ(i).toFixed(2), j = mem[k] || (mem[k] = [(R() - .5) * o.jit, (R() - .5) * o.jit, (R() - .5) * o.jit]); a.setXYZ(i, a.getX(i) + j[0], a.getY(i) + j[1], a.getZ(i) + j[2]); } }
      const src = g.attributes.position, v = o.top !== undefined, mix = []; if (v) { let y0 = 1e9, y1 = -1e9; for (let i = 0; i < src.count; i++) { const y = src.getY(i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } for (let i = 0; i < src.count; i++) mix.push((src.getY(i) - y0) / (y1 - y0 || 1)); }
      const s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s; _m.compose(_p.set(...(o.p || [0, 0, 0])), _q.setFromEuler(_e.set(...(o.r || [0, 0, 0]))), _s.set(...s)); if (o.m) _m.premultiply(o.m); g.applyMatrix4(_m);
      if (o.flat || o.jit) { g.deleteAttribute('normal'); g.computeVertexNormals(); }
      const P = g.attributes.position, N = g.attributes.normal, flip = _m.determinant() < 0; _c.set(color); if (v) _d.set(o.top); const E = new THREE.Color(), UV = o.paint && g.attributes.uv, cell = {}, key = i => { let u0 = 9, u1 = -9, v0 = 9, v1 = -9; for (let k = i; k < i + 3; k++) { const u = UV.getX(k), w = UV.getY(k); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, w); v1 = Math.max(v1, w); } return ((v0 + v1) / 2).toFixed(3) + '_' + Math.round(((u0 + u1) / 2) * 240); };
      if (UV) for (let i = 0; i < P.count; i += 3) { const c = cell[key(i)] ||= [0, 0, 0, 0]; for (let k = i; k < i + 3; k++) { c[0] += P.getX(k); c[1] += P.getY(k); c[2] += P.getZ(k); c[3]++; } }
      for (let i = 0; i < P.count; i += 3) {
        let pc = null, em = o.emit || 0; if (UV) { const c = cell[key(i)], q = o.paint(c[0] / c[3], c[1] / c[3], c[2] / c[3]); if (q) pc = E.set(q); }
        for (const j of flip ? [0, 2, 1] : [0, 1, 2]) { const k = i + j, t = mix[k] || 0; this.p.push(P.getX(k), P.getY(k), P.getZ(k)); this.n.push(N.getX(k), N.getY(k), N.getZ(k)); pc ? this.c.push(pc.r, pc.g, pc.b) : this.c.push(v ? lerp(_c.r, _d.r, t) : _c.r, v ? lerp(_c.g, _d.g, t) : _c.g, v ? lerp(_c.b, _d.b, t) : _c.b); this.a.push(em, typeof o.sway === 'function' ? o.sway(P.getX(k), P.getY(k), P.getZ(k)) : o.sway || 0, o.gloss || 0); this.b.push(this.bone); }
      }
      return this;
    }
    tri(a, b, c, color, o = {}) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1;
      _c.set(color); for (const v of [a, b, c]) { this.p.push(v[0], v[1], v[2]); this.n.push(nx / l, ny / l, nz / l); this.c.push(_c.r, _c.g, _c.b); this.a.push(o.emit || 0, o.sway || 0, o.gloss || 0); this.b.push(this.bone); } return this;
    }
    quad(a, b, c, d, color, o) { return this.tri(a, b, c, color, o).tri(a, c, d, color, o); }
    box(w, h, d, c, o) { return this.add(new THREE.BoxGeometry(w, h, d), c, o); }
    cyl(rt, rb, h, c, o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg || 10, o.rows || 1), c, o); }
    cone(r, h, c, o = {}) { return this.add(new THREE.ConeGeometry(r, h, o.seg || 6), c, { flat: 1, ...o }); }
    sph(r, c, o = {}) { return this.add(new THREE.SphereGeometry(r, o.seg || 14, o.seg2 || 10), c, o); }
    dome(r, c, o = {}) { return this.add(new THREE.SphereGeometry(r, o.seg || 14, 6, 0, TAU, 0, o.cut || Math.PI / 2), c, o); }
    ico(r, c, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.det || 0), c, { flat: 1, ...o }); }
    tor(r, t, c, o = {}) { return this.add(new THREE.TorusGeometry(r, t, o.seg2 || 6, o.seg || 16, o.arc || TAU), c, o); }
    /** Révolution autour de y : profil [[rayon, hauteur]…]. */
    lathe(pts, c, o = {}) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 18), c, o); }
    /** Segment de membre : du point 0 vers le bas, bouts arrondis. */
    limb(len, r0, r1, c, o = {}) { const n = 5, b = o.bulge ?? .12, pts = []; for (let i = 0; i <= 4; i++) { const a = -Math.PI / 2 + i / 4 * Math.PI / 2; pts.push([Math.max(.01, Math.cos(a) * r1), -len + Math.sin(a) * r1]); } for (let i = 1; i < n; i++) { const t = i / n; pts.push([lerp(r1, r0, t) * (1 + Math.sin(t * Math.PI) * b), -len + t * len]); } for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push([Math.max(.01, Math.cos(a) * r0), Math.sin(a) * r0]); } return this.lathe(pts, c, { seg: 10, ...o }); }
    /** Plume ou lame courbe : part de l'origine le long de +y, se courbe vers +x. */
    blade(len, w, curve, col, tip, o = {}) {
      const n = o.n || 5, th = w * .22, M = new THREE.Matrix4().compose(new THREE.Vector3(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))), new THREE.Vector3(1, 1, 1)), A = new THREE.Color(col), B = new THREE.Color(tip), v = new THREE.Vector3(), rows = [];
      let x = 0, y = 0, a = 0; for (let i = 0; i <= n; i++) { const t = i / n, W = w * (o.shape ? o.shape(t) : Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI * .94) * .92 + .08), T = p => { v.set(...p).applyMatrix4(M); return [v.x, v.y, v.z]; }, ca = Math.cos(a), sa = Math.sin(a); rows.push(o.side ? [T([x + W * ca, y - W * sa, 0]), T([x, y, th * (1 - t * .8)]), T([x - W * ca, y + W * sa, 0]), T([x, y, -th * (1 - t * .8)])] : [T([x, y, -W]), T([x + th * (1 - t), y, 0]), T([x, y, W]), T([x - th * (1 - t), y, 0])]); a += curve / n; x += Math.sin(a) * len / n; y += Math.cos(a) * len / n; }
      for (let i = 0; i < n; i++) { const c = A.clone().lerp(B, Math.pow((i + .5) / n, 1.4)), q = { ...o, sway: (o.sway || 0) * (i + 1) / n }; for (let k = 0; k < 4; k++) this.quad(rows[i][k], rows[i][(k + 1) % 4], rows[i + 1][(k + 1) % 4], rows[i + 1][k], c, q); } return this;
    }
    /** Tube le long de points [x,y,z], rayon variable ; col(t, k) ou couleur. */
    tube(pts, r0, r1, col, o = {}) {
      const n = pts.length - 1, sg = o.seg || 7, V = THREE.Vector3, P = pts.map(p => new V(...p)), rings = []; for (let i = 0; i <= n; i++) { const d = P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), u = Math.abs(d.z) > .9 ? new V(1, 0, 0) : new V(0, 0, 1), a = d.clone().cross(u).normalize(), b = d.clone().cross(a), t = i / n, r = (o.rad ? o.rad(t) : lerp(r0, r1, t)); rings.push(Array.from({ length: sg }, (_, k) => { const q = k / sg * TAU; return [P[i].x + (a.x * Math.cos(q) + b.x * Math.sin(q)) * r, P[i].y + (a.y * Math.cos(q) + b.y * Math.sin(q)) * r, P[i].z + (a.z * Math.cos(q) + b.z * Math.sin(q)) * r]; })); }
      for (let i = 0; i < n; i++) { const c = typeof col === 'function' ? col((i + .5) / n, i) : col; for (let k = 0; k < sg; k++) this.quad(rings[i][k], rings[i][(k + 1) % sg], rings[i + 1][(k + 1) % sg], rings[i + 1][k], c, { ...o, sway: (o.sway || 0) * i / n }); } return this;
    }
    build() {
      const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('aux', new F(this.a, 3));
      if (this.b.some(b => b >= 0)) { const I = new Uint16Array(this.b.length * 4), W = new Float32Array(this.b.length * 4); this.b.forEach((b, i) => { I[i * 4] = b; W[i * 4] = 1; }); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)); g.setAttribute('skinWeight', new F(W, 4)); }
      this.p = this.n = this.c = this.a = this.b = null; return g;
    }
    mesh(mat = MAT) { const m = new THREE.Mesh(this.build(), mat); m.frustumCulled = false; m.castShadow = true; return m; }
  }

  // ── Bruit en texture : nuages, flaques, fumée ──────────────────
  const noiseTex = (() => {
    const N = 128, h = new Uint8Array(N * N * 4), R = seeded(7), lat = {}, l = (o, x, y) => lat[o * 1e6 + x * 1e3 + y] ??= R();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0, amp = .53; for (let o = 0; o < 4; o++) { const f = 6 << o, u = x / N * f, w = y / N * f, xi = u | 0, yi = w | 0, fx = smooth(0, 1, u - xi), fy = smooth(0, 1, w - yi), x1 = (xi + 1) % f, y1 = (yi + 1) % f; v += amp * lerp(lerp(l(o, xi, yi), l(o, x1, yi), fx), lerp(l(o, xi, y1), l(o, x1, y1), fx), fy); amp *= .5; } const i = (y * N + x) * 4; h[i] = h[i + 1] = h[i + 2] = v * 255; h[i + 3] = 255; }
    const t = new THREE.DataTexture(h, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();

  window.C3 = { THREE, TAU, PX, clamp, lerp, rnd, smooth, damp, pick, seeded, U, BEND, patch, MAT, MAT2, MATCITY, MATHIT, MATRED, ghostMat, Geo, noiseTex };
})();
