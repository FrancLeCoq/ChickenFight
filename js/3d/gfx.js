/* Rendu 3D : image finale (halo, contraste, grain), particules, éclats, marques lumineuses. */
(() => {
  'use strict';
  const { THREE, TAU, U, BEND, clamp, lerp, rnd, damp, pick, Geo, MAT, MAT2, patch } = window.C3, _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  const PRE = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

  // ── Image finale ───────────────────────────────────────────────
  const Gfx = {
    q: 2, res: 1, ft: 16, slowT: 0, hit: 0, dark: 0, flash: 0, dead: false,
    init(cv, scene, camera, sun) {
      Object.assign(this, { cv, scene, camera, sun });
      this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
      const r = this.r; r.setClearColor(0, 1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping;
      const hf = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'), mk = (s, d) => new THREE.WebGLRenderTarget(2, 2, { type: hf ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: s, depthBuffer: d });
      this.rt = mk(4, true); this.refl = mk(0, true); this.b = [mk(0, false), mk(0, false), mk(0, false), mk(0, false)]; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const V = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', sm = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
      this.mBright = sm({ t: { value: null }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;varying vec2 vU;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);vec3 s=min(texture2D(t,vU+o*p).rgb,vec3(9.));c+=s*smoothstep(.95,2.,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}');
      this.mBlur = sm({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;varying vec2 vU;void main(){vec3 c=texture2D(t,vU).rgb*.227;c+=(texture2D(t,vU+d*1.385).rgb+texture2D(t,vU-d*1.385).rgb)*.316;c+=(texture2D(t,vU+d*3.231).rgb+texture2D(t,vU-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
      this.mOut = sm({ t: { value: null }, b0: { value: null }, b1: { value: null }, uB: { value: 1 }, uHit: { value: 0 }, uDark: { value: 0 }, uFlash: { value: 0 }, uTime: U.uTime }, `
        uniform sampler2D t,b0,b1;uniform float uB,uHit,uDark,uFlash,uTime;varying vec2 vU;
        vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
        void main(){vec2 q=vU-.5;float r=length(q*vec2(1.15,1.));float ab=uHit*.014*r;vec3 c;
          if(ab>.0002)c=vec3(texture2D(t,vU+q*ab).r,texture2D(t,vU).g,texture2D(t,vU-q*ab).b);else c=texture2D(t,vU).rgb;
          if(uB>.5)c+=texture2D(b0,vU).rgb*.5+texture2D(b1,vU).rgb*.62;
          c+=uFlash*vec3(.55,.65,1.);c=aces(min(max(c,vec3(0.)),vec3(60.))*.95);
          float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.2);c*=1.-smoothstep(.45,.9,r)*(.38+uDark*.5);
          c=mix(c,vec3(.85,.05,.05),uHit*smoothstep(.25,.75,r)*.5);c=pow(c,vec3(1./2.2));
          c+=(fract(sin(dot(vU*913.+uTime,vec2(12.9,78.2)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}`);
      this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mOut); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; });
    },
    resize() {
      const w = this.cv.clientWidth || 640, h = this.cv.clientHeight || 360, pr = Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][this.q]) * this.res; this.cw = w; this.ch = h; this.r.setPixelRatio(pr); this.r.setSize(w, h, false);
      const W = Math.max(2, w * pr | 0), H = Math.max(2, h * pr | 0); this.W = W; this.H = H; const s = this.q ? 4 : 0; if (this.rt.samples !== s) { this.rt.dispose(); this.rt.samples = s; }
      this.rt.setSize(W, H); this.refl.setSize(W >> 1, H >> 1); this.b[0].setSize(W >> 2, H >> 2); this.b[1].setSize(W >> 2, H >> 2); this.b[2].setSize(W >> 4 || 1, H >> 4 || 1); this.b[3].setSize(W >> 4 || 1, H >> 4 || 1);
      this.sun.castShadow = this.q > 0; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); Parts.px.value = H; if (this.onSize) this.onSize(W, H);
    },
    /** Allège l'image si l'appareil peine. Renvoie vrai quand il n'y a plus rien à alléger. */
    adapt(ms) {
      if (ms > 200) return false; this.ft = lerp(this.ft, ms, .06); if (this.lock) return false;
      if (this.ft > 23) { this.slowT += ms; if (this.slowT > 1100) { this.slowT = 0; const v = this.ft, cap = x => Math.abs(x - 33.4) < 1.8; this.ft = 17; this.tries = (this.tries || 0) + 1; if (this.tries === 1) this.v0 = v;
        // Écran bridé à 30 images/s par l'économie d'énergie : alléger ne change rien, on rétablit
        if (this.tries === 3 && cap(v) && cap(this.v0)) { this.lock = true; this.q = 2; this.res = 1; this.resize(); return false; }
        if (this.q === 2) this.q = 1; else if (this.res > .8) this.res = .78; else if (this.q === 1) { this.q = 0; this.res = 1; } else if (this.res > .6) this.res = .6; else { this.bad = (this.bad || 0) + 1; return this.bad > 2 && v > 42; } this.resize(); } } else this.slowT = Math.max(0, this.slowT - ms); return false;
    },
    pass(m, src, dst) { this.quad.material = m; if (src) m.uniforms.t.value = src.texture; this.r.setRenderTarget(dst); this.r.render(this.qs, this.cam); },
    render(hide, ground) {
      const r = this.r, hq = this.q > 0, scene = this.scene, camera = this.camera; ground.uRefl.value = this.q > 1 ? 1 : 0; this.fr = (this.fr || 0) + 1;
      // 1. Reflets : la scène retournée sous le bitume mouillé (une image sur deux suffit)
      if (this.q > 1 && this.fr % 2 === 0) { const vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false); scene.scale.y = -1; U.uFlip.value = -1; r.shadowMap.needsUpdate = false; r.setRenderTarget(this.refl); r.clear(); r.render(scene, camera); scene.scale.y = 1; U.uFlip.value = 1; hide.forEach((o, i) => o.visible = vis[i]); scene.updateMatrixWorld(true); }
      // 2. Image principale
      r.shadowMap.needsUpdate = hq; r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera);
      // 3. Halo, puis composition
      if (hq) { this.mBright.uniforms.p.value.set(1 / this.W, 1 / this.H); this.pass(this.mBright, this.rt, this.b[0]); const bl = (a, b, k) => { const u = this.mBlur.uniforms.d.value; u.set(k / a.width, 0); this.pass(this.mBlur, a, b); u.set(0, k / a.height); this.pass(this.mBlur, b, a); }; bl(this.b[0], this.b[1], 1.2); this.mBlur.uniforms.d.value.set(1 / this.b[0].width, 0); this.pass(this.mBlur, this.b[0], this.b[2]); bl(this.b[2], this.b[3], 1.1); bl(this.b[2], this.b[3], 2); }
      const o = this.mOut.uniforms; o.uB.value = hq ? 1 : 0; o.b0.value = this.b[0].texture; o.b1.value = this.b[2].texture; o.uHit.value = this.hit; o.uDark.value = this.dark; o.uFlash.value = this.flash; this.pass(this.mOut, this.rt, null);
    }
  };

  // ── Particules rondes : feu, étincelles, fumée, gouttes ────────
  const Parts = {
    N: 700, i: 0, px: { value: 1 },
    init(scene) {
      const g = new THREE.BufferGeometry(), N = this.N; this.P = new Float32Array(N * 3); this.C = new Float32Array(N * 4); this.Z = new Float32Array(N); this.d = Array.from({ length: N }, () => ({ l: 0 }));
      for (const [n, a, s] of [['position', this.P, 3], ['c', this.C, 4], ['z', this.Z, 1]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); }
      this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ ...PRE, uniforms: { ...U, px: this.px }, vertexShader: BEND + 'attribute vec4 c;attribute float z;uniform float px;varying vec4 vC;void main(){vC=c;vec4 m=viewMatrix*vec4(position+bend(position),1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(z*px*1.3/-m.z,1.,300.);if(z<=0.)gl_Position=vec4(9.,9.,9.,1.);}', fragmentShader: 'varying vec4 vC;void main(){float a=smoothstep(.5,.16,length(gl_PointCoord-.5));gl_FragColor=vC*a;}' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; scene.add(this.mesh);
    },
    emit(x, y, z, vx, vy, vz, life, size, col, add = 0, grav = 0, grow = 0, alpha = 1) { const p = this.d[this.i]; _c.set(col); p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.l = p.m = life; p.s = size; p.r = _c.r; p.g = _c.g; p.b = _c.b; p.a = add; p.G = grav; p.w = grow; p.o = alpha; this.i = (this.i + 1) % this.N; },
    burst(x, y, z, n, o) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(o.v0 || 1, o.v || 5), u = rnd(-.1, 1) * (o.up || 1); this.emit(x, y, z, Math.cos(a) * v, u * v, Math.sin(a) * v * .7, rnd(.5, 1) * (o.l || .6), rnd(.6, 1) * (o.s || .3), pick(o.c), o.add ? (o.k || 2.4) : 0, o.g ?? 10, o.w || 0, o.o || 1); } },
    update(dt) {
      for (let i = 0; i < this.N; i++) { const p = this.d[i]; if (p.l <= 0) { this.Z[i] = 0; continue; } p.l -= dt; p.vy -= p.G * dt; const f = 1 - 1.7 * dt; p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05 && p.G > 0) { p.y = .05; p.vy *= -.25; p.l -= dt; } const t = clamp(p.l / p.m, 0, 1), a = Math.min(1, t * 1.8) * p.o, k = p.a ? p.a * a : a; this.P[i * 3] = p.x; this.P[i * 3 + 1] = p.y; this.P[i * 3 + 2] = p.z; this.C[i * 4] = p.r * k; this.C[i * 4 + 1] = p.g * k; this.C[i * 4 + 2] = p.b * k; this.C[i * 4 + 3] = p.a ? 0 : a; this.Z[i] = p.s * (1 + (1 - t) * p.w) * (p.a ? .4 + .6 * t : 1); }
      const A = this.mesh.geometry.attributes; A.position.needsUpdate = A.c.needsUpdate = A.z.needsUpdate = true;
    },
    clear() { for (const p of this.d) p.l = 0; }
  };

  // ── Éclats solides : plumes, cailloux, poils ───────────────────
  const Bits = {
    L: [], N: 110,
    init(scene) {
      const f = new Geo(); f.blade(.62, .1, .7, '#ffffff', '#cccccc', { p: [0, -.3, 0], n: 3 }); const r = new Geo(); r.ico(.12, '#ffffff', { s: [1, .8, 1.1] }); this.M = [f.build(), r.build()].map(g => { const m = new THREE.InstancedMesh(g, MAT2, this.N); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < this.N; i++) m.setColorAt(i, _c.set('#fff')); m.instanceColor.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; });
    },
    add(k, x, y, z, vx, vy, vz, col, s, life) { this.L.push({ k, x, y, z, vx, vy, vz, col: new THREE.Color(col), s, l: life, m: life, r: rnd(TAU), r2: rnd(TAU), w: rnd(-7, 7) }); if (this.L.length > 150) this.L.shift(); },
    update(dt) {
      const n = [0, 0]; for (const b of this.L) { b.l -= dt; const g = b.k ? 22 : 4.2, dr = b.k ? .6 : 2.6; b.vy -= g * dt; b.vx *= 1 - dr * dt; b.vy *= 1 - (b.k ? 0 : 1.6) * dt; b.vz *= 1 - dr * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .06) { b.y = .06; b.vy *= -.3; b.vx *= .5; b.w *= .4; } b.r += b.w * dt; b.r2 += b.w * .6 * dt; if (b.l <= 0) continue; const m = this.M[b.k]; if (n[b.k] >= this.N) continue; _m.compose(_p.set(b.x, b.y, b.z), _q.setFromEuler(_e.set(b.r2, b.r * .5, b.r)), _s.setScalar(b.s * Math.min(1, b.l * 3))); m.setMatrixAt(n[b.k], _m); m.setColorAt(n[b.k]++, b.col); }
      this.L = this.L.filter(b => b.l > 0); this.M.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
    },
    clear() { this.L = []; }
  };

  // ── Marques lumineuses : anneaux, étoiles, tranchants, ombres ──
  const T = { glow: 0, ring: 1, star: 2, slash: 3, arc: 4, shadow: 5, blood: 6, hex: 7 };
  const Marks = {
    N: 90, n: 0, L: [],
    init(scene) {
      const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); this.A = new Float32Array(this.N * 4); this.B = new Float32Array(this.N * 4); this.C = new Float32Array(this.N * 4); this.D = new Float32Array(this.N * 2);
      for (const [n, a, s] of [['iA', this.A, 4], ['iB', this.B, 4], ['iC', this.C, 4], ['iD', this.D, 2]]) { const q = new THREE.InstancedBufferAttribute(a, s); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, q); }
      this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PRE, side: THREE.DoubleSide, uniforms: { ...U }, vertexShader: BEND + `attribute vec4 iA,iB,iC;attribute vec2 iD;varying vec2 vQ;varying vec4 vC;varying vec2 vD;varying float vT;
        void main(){vQ=position.xy*2.;vC=iC;vD=iD;vT=iA.w;float c=cos(iB.z),s=sin(iB.z);vec2 l=position.xy*iB.xy*2.;l=vec2(c*l.x-s*l.y,s*l.x+c*l.y);vec3 w=iA.xyz;vec4 m;if(iB.w>.5){w.xz+=l;m=viewMatrix*vec4(w+bend(w),1.);}else{m=viewMatrix*vec4(w+bend(w),1.);m.xy+=l;m.z+=.9;}gl_Position=projectionMatrix*m;}`,
        fragmentShader: `varying vec2 vQ;varying vec4 vC;varying vec2 vD;varying float vT;
        void main(){float r=length(vQ),a=atan(vQ.y,vQ.x),u=vD.x;int t=int(vT+.5);float s=0.,k=0.;vec3 w=vec3(0.);
          if(t==0){s=pow(max(0.,1.-r),2.);}
          else if(t==1){float e=.9*(1.-(1.-u)*(1.-u));s=smoothstep(.07*(1.-u)+.015,0.,abs(r-e))*(1.-u);}
          else if(t==2){float n=.5+.5*cos(a*9.+vD.y);float R=mix(.4,1.,n*n);s=smoothstep(R,R-.12,r)*(1.-u);w=vec3(smoothstep(R*.7,R*.4,r));}
          else if(t==3){float y=abs(vQ.y)*9.;float e=(1.-vQ.x*vQ.x)*(1.-u*.7);s=smoothstep(e,e-.5,y)*(1.-u);w=vec3(smoothstep(e*.5,0.,y));}
          else if(t==4){float d=(a+3.14159)/6.28318;float h=clamp(vD.y,0.,1.);float g=fract(d-h+1.);float tr=smoothstep(.42,0.,1.-g)*step(.55,g);float b=smoothstep(.34*tr+.02,.0,abs(r-.76));s=b*tr*(1.-u);w=vec3(smoothstep(.12*tr,0.,abs(r-.8))*tr);}
          else if(t==5){k=smoothstep(1.,.2,r)*.62;}
          else if(t==6){float R=.78+.16*sin(a*5.+vD.y)+.08*sin(a*9.);s=smoothstep(R,R-.14,r);k=s*.92;}
          else{float q=max(abs(vQ.x)*.9+abs(vQ.y)*.5,abs(vQ.y));s=(smoothstep(.12,0.,abs(q-.82))+step(q,.82)*.25)*(1.-u);}
          vec3 o=(vC.rgb*s+w*s*.75)*vC.a;gl_FragColor=vec4(o,k*vC.a);}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; scene.add(this.mesh);
    },
    /** Marque posée pour cette image seulement. */
    put(t, x, y, z, w, h, rot, flat, col, k, a, u = 0, seed = 0) { if (this.n >= this.N) return; const i = this.n++; this.A.set([x, y, z, T[t]], i * 4); this.B.set([w, h, rot, flat ? 1 : 0], i * 4); _c.set(col); this.C.set([_c.r * k, _c.g * k, _c.b * k, a], i * 4); this.D.set([u, seed], i * 2); },
    /** Marque animée qui vit `life` secondes. */
    add(t, x, y, z, w, h, rot, flat, col, k, life) { this.L.push({ t, x, y, z, w, h, rot, flat, col, k, life, a: 0, seed: rnd(6) }); if (this.L.length > 46) this.L.shift(); },
    begin(dt) { this.n = 0; for (const m of this.L) { m.a += dt; if (m.a < m.life) this.put(m.t, m.x, m.y, m.z, m.w, m.h, m.rot, m.flat, m.col, m.k, m.t === 'glow' ? 1 - m.a / m.life : 1, m.a / m.life, m.seed); } this.L = this.L.filter(m => m.a < m.life); },
    end() { const g = this.mesh.geometry; g.instanceCount = this.n; for (const k of ['iA', 'iB', 'iC', 'iD']) g.attributes[k].needsUpdate = true; },
    clear() { this.L = []; }
  };

  // ── Foudre : segments incandescents ────────────────────────────
  const Bolts = {
    L: [], init(scene) { this.m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), patch(new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 7, 12), fog: false }), false), 90); this.m.frustumCulled = false; this.m.count = 0; scene.add(this.m); },
    add(x, z = 0, y1 = 13) { const p = [[x + rnd(-1.5, 1.5), y1, z + rnd(-2, 0)]]; for (let i = 1; i < 9; i++) p.push([lerp(p[0][0], x, i / 9) + rnd(-.55, .55), lerp(y1, 0, i / 9), lerp(p[0][2], z, i / 9) + rnd(-.3, .3)]); p.push([x, 0, z]); this.L.push({ p, l: .3 }); if (this.L.length > 9) this.L.shift(); },
    update(dt) { let n = 0; const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(); for (const b of this.L) { b.l -= dt; if (b.l <= 0 || (b.l * 30 | 0) % 4 === 1) continue; for (let i = 0; i < 9 && n < 90; i++) { const a = b.p[i], c = b.p[i + 1]; d.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const l = d.length(); _m.compose(_p.set((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), _q.setFromUnitVectors(up, d.normalize()), _s.set(.07, l * 1.05, .07)); this.m.setMatrixAt(n++, _m); } } this.L = this.L.filter(b => b.l > 0); this.m.count = n; this.m.instanceMatrix.needsUpdate = true; },
    clear() { this.L = []; }
  };
  Object.assign(window.C3, { Gfx, Parts, Bits, Marks, Bolts, PRE });
})();
