/* Sfondo 3D astratto della plancia, in secondo piano: particelle, seta, vetro e metallo */
import * as THREE from './three.module.min.js';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function start(canvas) {
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.setClearColor(0xffffff, 0);
  ren.toneMapping = THREE.ACESFilmicToneMapping; ren.outputColorSpace = THREE.SRGBColorSpace; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 400); cam.position.set(0, 0, 32);
  const mouse = new THREE.Vector2(), sm = new THREE.Vector2(), MOB = innerWidth < 760;
  let moved = false; addEventListener('pointermove', e => { moved = true; mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); }, { passive: true });
  let sk = 0, skS = 0; addEventListener('scroll', () => { sk = scrollY / Math.max(1, document.body.scrollHeight - innerHeight); }, { passive: true });

  /* ===== 1. PARTICELLE: una nuvola con profondità di campo che si ricompone tra forme ===== */
  const P = (() => {
    const sc = new THREE.Scene(), N = MOB ? 12000 : 26000;
    /* forme da progettisti: villetta, condominio, cantiere con gru, pianta quotata, quartiere */
    const mk = () => ({ S: [], F: [] });
    const L = (o, a, b) => o.S.push([a, b]);
    const box = (o, x0, y0, z0, x1, y1, z1, faces) => { const P = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => L(o, P[i], P[j]));
      if (faces) { o.F.push([[x0, y0, z1], [x1 - x0, 0, 0], [0, y1 - y0, 0]], [[x1, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0]], [[x0, y0, z0], [x1 - x0, 0, 0], [0, y1 - y0, 0]], [[x0, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0]]); } };
    const win = (o, x0, y0, x1, y1, z) => { L(o, [x0, y0, z], [x1, y0, z]); L(o, [x1, y0, z], [x1, y1, z]); L(o, [x1, y1, z], [x0, y1, z]); L(o, [x0, y1, z], [x0, y0, z]); L(o, [(x0 + x1) / 2, y0, z], [(x0 + x1) / 2, y1, z]); };
    const villa = (() => { const o = mk(); box(o, -8, -6, -5, 8, 0, 5, true);
      for (const x of [-8.6, 8.6]) { L(o, [x, 0, -5.6], [x, 5, 0]); L(o, [x, 5, 0], [x, 0, 5.6]); }
      L(o, [-8.6, 5, 0], [8.6, 5, 0]); L(o, [-8.6, 0, 5.6], [8.6, 0, 5.6]); L(o, [-8.6, 0, -5.6], [8.6, 0, -5.6]);
      o.F.push([[-8.6, 0, 5.6], [17.2, 0, 0], [0, 5, -5.6]], [[-8.6, 0, -5.6], [17.2, 0, 0], [0, 5, 5.6]]);
      win(o, -1, -6, 1, -2, 5); for (const x of [-6.5, -3.8, 2.6, 5.3]) win(o, x, -4.2, x + 1.6, -1.6, 5);
      for (const z of [-3, 1.2]) { L(o, [8, -4.2, z], [8, -1.6, z]); L(o, [8, -4.2, z + 1.8], [8, -1.6, z + 1.8]); L(o, [8, -4.2, z], [8, -4.2, z + 1.8]); L(o, [8, -1.6, z], [8, -1.6, z + 1.8]); }
      box(o, 3.5, 1.5, -2.6, 4.7, 6, -1.4); for (let x = -12; x <= 12; x += 1.5) L(o, [x, -6, 9], [x, -5, 9]); L(o, [-12, -5.2, 9], [12, -5.2, 9]); L(o, [0, -6, 5], [0, -6, 9]); return o; })();
    const condo = (() => { const o = mk(); box(o, -9, -9, -5, 9, 9, 5, true);
      for (let f = 0; f < 6; f++) { const y = -9 + f * 3; L(o, [-9, y, 5], [9, y, 5]); if (f) { box(o, -7.5, y - .15, 5, 7.5, y, 6.6); L(o, [-7.5, y + 1, 6.6], [7.5, y + 1, 6.6]); for (let x = -7.5; x <= 7.5; x += 1) L(o, [x, y, 6.6], [x, y + 1, 6.6]); }
        for (let k = 0; k < 5; k++) { const x = -8 + k * 3.4; win(o, x + .4, y + .7, x + 2.2, y + 2.5, 5); } }
      box(o, -9.3, 9, -5.3, 9.3, 9.8, 5.3); box(o, 2, 9.8, -2, 5, 11.5, 1); return o; })();
    const site = (() => { const o = mk(); const X = [-9, -3, 3, 9], Z = [-5, 0, 5];
      for (const x of X) for (const z of Z) L(o, [x, -9, z], [x, x > 3 ? 0 : 3, z]);
      for (const y of [-6, -3, 0]) { for (const z of Z) L(o, [-9, y, z], [9, y, z]); for (const x of X) L(o, [x, y, -5], [x, y, 5]); o.F.push([[-9, y, -5], [18, 0, 0], [0, 0, 10]]); }
      for (const z of Z) L(o, [-9, 3, z], [3, 3, z]);
      for (let x = -9.8; x <= 9.8; x += 2.45) L(o, [x, -9, 6.2], [x, 1.5, 6.2]); for (let y = -9; y <= 1.5; y += 1.75) L(o, [-9.8, y, 6.2], [9.8, y, 6.2]);
      const cx = 13, w = .9; for (const [a, b] of [[0, 0], [w, 0], [w, w], [0, w]]) L(o, [cx + a, -9, b], [cx + a, 17, b]);
      for (let y = -9; y < 17; y += 1.6) { L(o, [cx, y, 0], [cx + w, y + 1.6, 0]); L(o, [cx, y, w], [cx + w, y + 1.6, w]); }
      L(o, [cx + 6, 17, .45], [-14, 17, .45]); L(o, [cx + .45, 20, .45], [-14, 17, .45]); L(o, [cx + .45, 20, .45], [cx + 6, 17, .45]);
      for (let x = cx; x > -14; x -= 1.6) L(o, [x, 17, .45], [x - .8, 16.2, .45]); L(o, [-14, 17, .45], [-14, 16.2, .45]); L(o, [-14, 16.2, .45], [cx, 16.2, .45]);
      L(o, [-5, 16.2, .45], [-5, 6, .45]); box(o, -8, 5.6, .2, -2, 6, .7); return o; })();
    const plan = (() => { const o = mk(), y = -3; const W = (x0, z0, x1, z1) => { L(o, [x0, y, z0], [x1, y, z1]); L(o, [x0, y + .01, z0 + .35], [x1, y + .01, z1 + .35]); };
      const R = (x0, z0, x1, z1) => { W(x0, z0, x1, z0); W(x0, z1, x1, z1); L(o, [x0, y, z0], [x0, y, z1]); L(o, [x0 + .35, y, z0], [x0 + .35, y, z1]); L(o, [x1, y, z0], [x1, y, z1]); L(o, [x1 - .35, y, z0], [x1 - .35, y, z1]); };
      R(-13, -8, 13, 8); W(-13, 0, -4, 0); W(-1, 0, 13, 0); L(o, [2, y, -8], [2, y, -2]); L(o, [2, y, 1], [2, y, 8]); L(o, [-5, y, 0], [-5, y, 8]); L(o, [7, y, -8], [7, y, 0]);
      for (let k = 0; k <= 12; k++) { const a0 = k / 12 * Math.PI / 2, a1 = (k + 1) / 12 * Math.PI / 2; L(o, [-4 + 2.4 * Math.cos(a0), y, 2.4 * Math.sin(a0)], [-4 + 2.4 * Math.cos(a1), y, 2.4 * Math.sin(a1)]); }
      L(o, [-13, y, 10], [13, y, 10]); for (const x of [-13, -5, 2, 7, 13]) L(o, [x, y, 9.4], [x, y, 10.6]); L(o, [15, y, -8], [15, y, 8]); for (const z of [-8, 0, 8]) L(o, [14.4, y, z], [15.6, y, z]);
      for (let x = -12; x < -6; x += 1) o.F.push([[x, y, -7], [.8, 0, 0], [0, 0, 6]]); for (const [x, z] of [[9, -5], [-10, 4], [5, 5]]) box(o, x, y, z, x + 2.2, y + .9, z + 1.3);
      return o; })();
    const town = (() => { const o = mk(); [[-14, 6, 5], [-8, 11, 5], [-1, 15, 6], [6, 8, 5], [12, 12, 5], [-11, 4, 4.5, 7], [3, 5, 4, 7], [10, 6, 4, -8]].forEach(([x, h, w, z = 0]) => { box(o, x - w / 2, -8, z - 3, x + w / 2, -8 + h, z + 3, true); for (let y = -7; y < -8 + h - 1; y += 1.8) for (let k = 0; k < 2; k++) win(o, x - w / 2 + .6 + k * w / 2, y, x - w / 2 + w / 2 - .4 + k * w / 2, y + 1, z + 3); });
      for (let x = -20; x <= 20; x += 2) L(o, [x, -8, -10], [x, -8, 10]); return o; })();
    const SH = [villa, condo, site, plan, town];
    const sampler = o => { const Ls = o.S.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])), T = Ls.reduce((p, q) => p + q, 0), cum = []; let c = 0; Ls.forEach(l => { c += l; cum.push(c); });
      return () => { if (o.F.length && Math.random() < .16) { const f = o.F[Math.floor(Math.random() * o.F.length)], u = Math.random(), v = Math.random(); return [f[0][0] + f[1][0] * u + f[2][0] * v, f[0][1] + f[1][1] * u + f[2][1] * v, f[0][2] + f[1][2] * u + f[2][2] * v]; }
        let r = Math.random() * T, lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; }
        const [a, b] = o.S[lo], t = Math.random(), j = .06; return [a[0] + (b[0] - a[0]) * t + (Math.random() - .5) * j, a[1] + (b[1] - a[1]) * t + (Math.random() - .5) * j, a[2] + (b[2] - a[2]) * t + (Math.random() - .5) * j]; }; };
    const tf = (g, f) => () => f(g());
    const ca = Math.cos(.95), sa = Math.sin(.95);
    const gens = SH.map(sampler);
    gens[2] = tf(gens[2], p => [p[0] - 3, p[1], p[2]]);
    gens[3] = tf(gens[3], p => { const y = p[1] + 3, z = p[2]; return [p[0] * 1.15, (y * ca - z * sa) * 1.15, (y * sa + z * ca) * 1.15]; });
    const g = new THREE.BufferGeometry(), A = gens.map(() => new Float32Array(N * 3)), rnd = new Float32Array(N);
    for (let i = 0; i < N; i++) { gens.forEach((f, k) => A[k].set(f(), i * 3)); rnd[i] = Math.random(); }
    g.setAttribute('position', new THREE.BufferAttribute(A[0], 3)); A.forEach((a, k) => g.setAttribute('s' + k, new THREE.BufferAttribute(a, 3))); g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 1));
    const U = { uT: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uK: { value: 1 }, uM: { value: new THREE.Vector3(99, 99, 0) }, uPR: { value: ren.getPixelRatio() }, uF: { value: 32 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: `attribute vec3 s0,s1,s2,s3,s4; attribute float rnd; uniform float uT,uA,uB,uK,uPR,uF; uniform vec3 uM; varying float vR,vA;
        vec3 pk(float i){ return i<.5?s0: i<1.5?s1: i<2.5?s2: i<3.5?s3: s4; }
        void main(){ float k = smoothstep(rnd*.6, rnd*.6+.4, uK);
          float side = step(.5, k);
          vec3 p = mix(pk(uA), pk(uB), side);
          float fade = abs(k*2.-1.);
          p.y += (1.-fade) * (side > .5 ? -1.6 : 1.6);
          float burst = 0.;
          p += vec3(sin(p.y*.3+uT*.7+rnd*6.28), cos(p.x*.25+uT*.6+rnd*3.1), sin(p.z*.3+uT*.5+rnd*9.)) * (.04 + .55*burst);
          vec3 dm = p - uM; float dd = length(dm.xy); p.xy += normalize(dm.xy+.001) * smoothstep(6.,0.,dd) * 2.6;
          vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv;
          float dof = abs(-mv.z - uF);
          vR = step(.972, rnd);
          gl_PointSize = uPR * (1.4 + rnd*1.2 + vR*1.2 + dof*.55) * (30./-mv.z);
          vA = (.7 + rnd*.3) / (1. + dof*.22) * smoothstep(0., .35, fade); }`,
      fragmentShader: `varying float vR,vA; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; float a = smoothstep(.5,.0,d);
        vec3 c = mix(vec3(.11,.12,.14), vec3(.82,.06,.16), vR); gl_FragColor = vec4(c, a*vA); }` });
    const cloud = new THREE.Points(g, m); sc.add(cloud);
    /* polvere grande e sfocata davanti e dietro */
    const DN = 260, dg = new THREE.BufferGeometry(), dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) dp.set([(Math.random() - .5) * 80, (Math.random() - .5) * 46, (Math.random() - .5) * 40], i * 3);
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPR: U.uPR, uT: U.uT }, vertexShader: `uniform float uPR,uT; void main(){ vec3 p = position; p.y += sin(uT*.2+p.x)*.8; vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv; gl_PointSize = uPR*900./-mv.z; }`,
      fragmentShader: `void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(.12,.13,.15, smoothstep(.5,.0,d)*.035); }` });
    sc.add(new THREE.Points(dg, dm));
    let cur = 0, t0 = -10;
    return { sc, frame(t) { if (t - t0 > 9) { t0 = t; U.uA.value = cur; cur = (cur + 1) % gens.length; U.uB.value = cur; }
      U.uK.value = Math.min(1, (t - t0) / 2.2); U.uT.value = t; if (moved) U.uM.value.set(sm.x * 19 / .62 - 11, sm.y * 11 / .62, 0); else U.uM.value.set(999, 999, 0);
      cloud.rotation.y = -.55 + Math.sin(t * .12) * .35 + skS * 1.6; cloud.rotation.x = .18 + sm.y * .1; cloud.position.x = MOB ? 0 : 7; cloud.scale.setScalar(MOB ? .5 : .62); } };
  })();

  /* ===== 2. SETA: un telo di nastri che ondeggia con luce morbida ===== */
  const S = (() => {
    const sc = new THREE.Scene(), geo = new THREE.PlaneGeometry(70, 40, MOB ? 160 : 320, MOB ? 90 : 180);
    const U = { uT: { value: 0 }, uM: { value: new THREE.Vector2() }, uS: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, extensions: { derivatives: true },
      vertexShader: `uniform float uT,uS; uniform vec2 uM; varying vec3 vN, vP; varying vec2 vUv;
        float h(vec2 p){ return sin(p.x*.12+uT*.55)*3.2 + sin(p.y*.2-uT*.42+p.x*.05)*2.4 + sin((p.x+p.y)*.07+uT*.3+uS*6.)*3. + exp(-dot(p-uM,p-uM)/90.)*5.; }
        void main(){ vUv = uv; vec3 p = position; float e = .4;
          float z = h(p.xy), zx = h(p.xy+vec2(e,0.)), zy = h(p.xy+vec2(0.,e));
          vN = normalize(vec3(-(zx-z)/e, -(zy-z)/e, 1.)); p.z += z;
          vec4 mv = modelViewMatrix*vec4(p,1.); vP = mv.xyz; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying vec3 vN, vP; varying vec2 vUv;
        void main(){ vec3 n = normalize(vN); vec3 v = normalize(-vP);
          vec3 L1 = normalize(vec3(-.4,.8,.6)), L2 = normalize(vec3(.7,-.2,.5));
          float d = max(dot(n,L1),0.)*.75 + max(dot(n,L2),0.)*.3;
          float sp = pow(max(dot(reflect(-L1,n),v),0.),40.)*.55;
          float fr = pow(1.-abs(dot(n,v)),2.5);
          float st = fract(vUv.y*46.); float stripe = smoothstep(0.,.08,st)*smoothstep(1.,.92,st);
          float band = smoothstep(.505,.51,vUv.y)*smoothstep(.535,.53,vUv.y);
          vec3 base = mix(vec3(.62,.63,.66), vec3(.97,.96,.95), d);
          vec3 c = mix(base, vec3(.80,.06,.16), band*.9) + sp + fr*.12;
          float edge = smoothstep(0.,.12,vUv.x)*smoothstep(1.,.88,vUv.x)*smoothstep(0.,.15,vUv.y)*smoothstep(1.,.85,vUv.y);
          gl_FragColor = vec4(c, (.55 + .45*stripe) * edge * .9); }` });
    const mesh = new THREE.Mesh(geo, mat); mesh.rotation.x = -1.05; mesh.rotation.z = .35; mesh.position.set(4, -3, -6); sc.add(mesh);
    return { sc, frame(t) { U.uT.value = t; U.uM.value.set(sm.x * 30, sm.y * 18); U.uS.value = skS; mesh.rotation.z = .35 + skS * .4; } };
  })();

  /* ===== 3. VETRO E METALLO: volumi lucidi che galleggiano ===== */
  const G = (() => {
    const sc = new THREE.Scene(), env = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ float h = normalize(p).y; gl_FragColor = vec4(mix(vec3(.55,.56,.6), vec3(1.), smoothstep(-.6,.7,h)),1.); }' }));
    env.add(sky);
    const pan = (w, h, x, y, z, c) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); env.add(p); };
    pan(40, 5, 0, 22, 4, 0xffffff); pan(6, 34, -24, 2, 8, 0xffffff); pan(5, 30, 24, 0, -6, 0xffffff); pan(10, 10, 14, 10, 20, 0xffffff); pan(5, 5, -10, -8, 22, 0xd0102a); pan(60, 6, 0, -22, 0, 0x2a2b2e);
    const pm = new THREE.PMREMGenerator(ren); sc.environment = pm.fromScene(env, .015).texture;
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, transmission: 1, thickness: 3, ior: 1.5, clearcoat: 1, iridescence: .35, iridescenceIOR: 1.3 });
    const frost = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, roughness: .35, transmission: 1, thickness: 2, ior: 1.4 });
    const steel = new THREE.MeshPhysicalMaterial({ color: 0xd4d6da, metalness: 1, roughness: .16, clearcoat: .8 });
    const dark = new THREE.MeshPhysicalMaterial({ color: 0x2b2d31, metalness: .9, roughness: .3, clearcoat: 1 });
    const red = new THREE.MeshPhysicalMaterial({ color: 0xc0182b, metalness: .6, roughness: .25, clearcoat: 1 });
    const items = [], grp = new THREE.Group(); sc.add(grp);
    const add = (geo, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.userData = { x, y, z, r: Math.random() * 6, rx, ry }; grp.add(m); items.push(m); return m; };
    add(new THREE.SphereGeometry(4.2, 96, 64), glass, 7, .5, 0);
    add(new THREE.TorusGeometry(5.8, .32, 48, 200), steel, 7, .5, 0, 1.2, .3);
    add(new THREE.TorusGeometry(1.7, .3, 32, 120), red, 14, -6, 2, .6, .4);
    add(new THREE.CapsuleGeometry(.5, 16, 12, 32), steel, 2, -4, -6, 0, 0).rotation.z = 1.1;
    add(new THREE.CapsuleGeometry(.38, 12, 12, 32), dark, 10, 7, -5, 0, 0).rotation.z = -.7;
    add(new THREE.BoxGeometry(3, 3, 3), frost, -8, 6, -8, .5, .6);
    add(new THREE.IcosahedronGeometry(1.6, 0), dark, -12, -6, -4, .3, .2);
    add(new THREE.SphereGeometry(1.2, 48, 32), steel, 16, 5, -2);
    add(new THREE.TorusKnotGeometry(1.4, .38, 220, 32), glass, -3, 8, -3);
    return { sc, frame(t) { items.forEach((m, i) => { const u = m.userData; m.position.y = u.y + Math.sin(t * .45 + u.r) * .7 - skS * (i % 2 ? 8 : -6); m.rotation.x = u.rx + t * .12 + skS * 2; m.rotation.y = u.ry + t * .16; });
      grp.position.x = MOB ? -6 : 0; grp.rotation.y = sm.x * .25; grp.rotation.x = -sm.y * .12; } };
  })();


  /* ===== 4. RENDER: un isolato residenziale con un cantiere, luce e ombre vere ===== */
  const RN = (() => {
    const sc = new THREE.Scene(), BG = new THREE.Color('#f6f5f2'); sc.fog = new THREE.Fog(BG, 70, 190);
    sc.add(new THREE.HemisphereLight(0xffffff, 0xd9d3c8, 1.25));
    const sun = new THREE.DirectionalLight(0xfff1df, 2.6); sun.position.set(-40, 55, 30); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 160 }); sun.shadow.bias = -.0005; sc.add(sun);
    const M = (c, r = .85, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const conc = M(0xe7e3dc), white = M(0xf7f6f3), dark = M(0x2c2e32, .5), steel = M(0xb9bec4, .4, .6), redm = M(0xb3242c, .5, .3), grass = M(0xe2dfd6, 1);
    const glass = new THREE.MeshStandardMaterial({ color: 0x9aa6b0, roughness: .08, metalness: .2, transparent: true, opacity: .42 });
    const add = (g, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; sc.add(o); return o; };
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const gr = add(new THREE.PlaneGeometry(500, 500), grass, 0, 0, 0); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    add(B(70, .08, 6), M(0xd6d2ca, 1), 0, .04, 14);
    /* palazzo residenziale: solai a sbalzo, pilastri, facciata vetrata; gli ultimi due piani in costruzione */
    const X0 = 8, W = 22, D = 12, H = 3.3, NF = 7;
    for (let f = 0; f <= NF; f++) { const y = f * H; add(B(W + (f ? 2.4 : 0), .34, D + (f ? 3 : 0)), f >= 6 ? conc : white, X0, y + .17, f ? 1.5 : 0); }
    for (let f = 0; f < NF; f++) { const y = f * H + .34, open = f >= 5;
      for (let i = 0; i <= 5; i++) for (const z of [-D / 2 + .3, D / 2 - .3]) add(B(.45, H - .34, .45), conc, X0 - W / 2 + .3 + i * (W - .6) / 5, y + (H - .34) / 2, z);
      if (!open) { add(B(W - .6, H - .9, .06), glass, X0, y + (H - .34) / 2, D / 2 - .1); add(B(W - .6, H - .9, .06), glass, X0, y + (H - .34) / 2, -D / 2 + .1);
        if (f) { add(B(W + 2.2, 1.05, .05), glass, X0, y + .5, D / 2 + 2.9); for (let i = 0; i <= 5; i++) add(B(.08, H - .8, .08), dark, X0 - W / 2 + .3 + i * (W - .6) / 5, y + (H - .8) / 2, D / 2 - .05); } } }
    add(B(4, 3, 4), white, X0 + 5, NF * H + 1.5, -2);
    /* ponteggio sui piani in costruzione */
    for (let i = 0; i <= 12; i++) add(B(.07, 2 * H + 1, .07), steel, X0 - W / 2 - 1 + i * (W + 2) / 12, 5 * H + H, D / 2 + 4.2);
    for (let j = 0; j <= 4; j++) add(B(W + 2, .07, .07), steel, X0, 5 * H + j * (2 * H) / 4, D / 2 + 4.2);
    /* gru a torre */
    const cx = X0 + W / 2 + 7, top = 40;
    for (const [a, b] of [[0, 0], [1.4, 0], [1.4, 1.4], [0, 1.4]]) add(B(.16, top, .16), white, cx + a, top / 2, -3 + b);
    for (let y = 1; y < top; y += 2.2) { add(B(1.4, .08, .08), white, cx + .7, y, -3); add(B(1.4, .08, .08), white, cx + .7, y, -1.6); add(B(.08, .08, 1.4), white, cx, y, -2.3); add(B(.08, .08, 1.4), white, cx + 1.4, y, -2.3); }
    add(B(46, .5, 1.3), white, cx - 16, top + .25, -2.3); add(B(12, .5, 1.3), white, cx + 6, top + .25, -2.3); add(B(3, 2.2, 2), conc, cx + 10, top - .6, -2.3); add(B(2, 2, 2), white, cx - 1, top - 1.2, -2.3);
    add(new THREE.CylinderGeometry(.04, .04, 14), dark, cx - 14, top - 7, -2.3); add(B(.6, .5, .5), redm, cx - 14, top - 14.2, -2.3);
    const beam = add(B(6, .35, .2), redm, cx - 14, top - 15.2, -2.3);
    /* villetta e alberi */
    const vx = -22; add(B(13, 6, 9), white, vx, 3, 2);
    const roof = new THREE.Shape(); roof.moveTo(-7.2, 0); roof.lineTo(0, 4); roof.lineTo(7.2, 0); roof.lineTo(-7.2, 0);
    const rg = new THREE.ExtrudeGeometry(roof, { depth: 10, bevelEnabled: false }); rg.translate(0, 0, -5); add(rg, M(0x9a9da2, .7), vx, 6, 2);
    for (const x of [-4, -1, 3.5]) add(B(1.6, 2, .1), dark, vx + x, 3.6, 6.55); add(B(1.6, 3, .1), dark, vx + 1.2, 1.5, 6.55);
    const tree = (x, z, s) => { add(new THREE.CylinderGeometry(.18 * s, .25 * s, 3 * s), M(0x8a8174), x, 1.5 * s, z); add(new THREE.IcosahedronGeometry(1.9 * s, 1), M(0xd2d4cc, 1), x, 4 * s, z); };
    [[-34, 9, 1.2], [-12, 10, 1], [-30, -6, 1.4], [26, 11, 1.1], [-6, -14, 1.3], [40, -8, 1.2], [-40, -2, 1]].forEach(a => tree(...a));
    add(B(10, 4, 8), white, -2, 2, -24); add(B(14, 9, 9), white, 30, 4.5, -26); add(B(9, 14, 9), white, -30, 7, -30);
    return { sc, bg: BG, frame(t) { beam.rotation.y = Math.sin(t * .35) * .25; }, cam(t) { const a = .75 + skS * 1.3 + Math.sin(t * .05) * .06 + sm.x * .05, r = MOB ? 78 : 66;
      cam.position.set(Math.sin(a) * r, 16 + skS * 10 + sm.y * 2, Math.cos(a) * r); cam.lookAt(MOB ? 4 : -13, 10, 0); } };
  })();
  const MODES = [P, S, G, RN];
  let mode = 0;
  const size = () => { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  const loop = now => { const t = RM ? 4 : now / 1000; sm.lerp(mouse, .045); skS += (sk - skS) * .06;
    MODES[mode].frame(t); if (MODES[mode].cam) MODES[mode].cam(t); else { cam.position.set(sm.x * 1.6, sm.y * 1.1, 32); cam.lookAt(0, 0, 0); } ren.render(MODES[mode].sc, cam); if (!RM) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return { set(m) { mode = m; if (RM) requestAnimationFrame(loop); } };
}
