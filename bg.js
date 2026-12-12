/* Sfondo 3D astratto della plancia, in secondo piano: particelle, seta, vetro e metallo */
import * as THREE from './three.module.min.js';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function start(canvas) {
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.setClearColor(0xffffff, 0);
  ren.toneMapping = THREE.ACESFilmicToneMapping; ren.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 300); cam.position.set(0, 0, 32);
  const mouse = new THREE.Vector2(), sm = new THREE.Vector2(), MOB = innerWidth < 760;
  addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); }, { passive: true });
  let sk = 0, skS = 0; addEventListener('scroll', () => { sk = scrollY / Math.max(1, document.body.scrollHeight - innerHeight); }, { passive: true });

  /* ===== 1. PARTICELLE: una nuvola con profondità di campo che si ricompone tra forme ===== */
  const P = (() => {
    const sc = new THREE.Scene(), N = MOB ? 12000 : 26000;
    const fib = (i, n, r) => { const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.39996; return [Math.cos(th) * rr * r, y * r, Math.sin(th) * rr * r]; };
    const helix = i => { const t = Math.random(), a = t * 6.283 * 3.2, s = i % 2 ? Math.PI : 0, r = 5 + Math.random() * .5; return Math.random() < .82 ? [Math.cos(a + s) * r, (t - .5) * 24, Math.sin(a + s) * r] : (() => { const k = Math.floor(t * 40) / 40, a2 = k * 6.283 * 3.2, u = Math.random() * 2 - 1; return [Math.cos(a2) * 5 * u, (k - .5) * 24, Math.sin(a2) * 5 * u]; })(); };
    const grid = i => { const g = Math.ceil(Math.sqrt(N)), x = (i % g) / g - .5, z = Math.floor(i / g) / g - .5; const X = x * 46, Z = z * 30; return [X, Math.sin(X * .22) * 2.6 + Math.cos(Z * .3) * 2.2 - 3, Z]; };
    const knot = () => { const t = Math.random() * 6.283, p = 2, q = 3, r = 6 + 2.2 * Math.cos(q * t); const c = [r * Math.cos(p * t), r * Math.sin(p * t), -2.2 * Math.sin(q * t)]; const j = 1.1; return [c[0] + (Math.random() - .5) * j, c[1] + (Math.random() - .5) * j, c[2] + (Math.random() - .5) * j]; };
    const oc = document.createElement('canvas'); oc.width = 480; oc.height = 200; const o = oc.getContext('2d'); o.font = '900 190px Archivo, Arial'; o.textBaseline = 'middle'; o.fillText('AX', 40, 104);
    const d = o.getImageData(0, 0, 480, 200).data, pts = []; for (let y = 0; y < 200; y += 2) for (let x = 0; x < 480; x += 2) if (d[(y * 480 + x) * 4 + 3] > 128) pts.push([(x - 190) / 11, -(y - 100) / 11, (Math.random() - .5) * 2]);
    const ax = () => pts[Math.floor(Math.random() * pts.length)] || [0, 0, 0];
    const gens = [i => fib(i, N, 10), helix, grid, knot, ax];
    const g = new THREE.BufferGeometry(), A = gens.map(() => new Float32Array(N * 3)), rnd = new Float32Array(N);
    for (let i = 0; i < N; i++) { gens.forEach((f, k) => A[k].set(f(i), i * 3)); rnd[i] = Math.random(); }
    g.setAttribute('position', new THREE.BufferAttribute(A[0], 3)); A.forEach((a, k) => g.setAttribute('s' + k, new THREE.BufferAttribute(a, 3))); g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 1));
    const U = { uT: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uK: { value: 1 }, uM: { value: new THREE.Vector3(99, 99, 0) }, uPR: { value: ren.getPixelRatio() }, uF: { value: 32 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: `attribute vec3 s0,s1,s2,s3,s4; attribute float rnd; uniform float uT,uA,uB,uK,uPR,uF; uniform vec3 uM; varying float vR,vA;
        vec3 pk(float i){ return i<.5?s0: i<1.5?s1: i<2.5?s2: i<3.5?s3: s4; }
        void main(){ float k = smoothstep(rnd*.45, rnd*.45+.55, uK);
          vec3 p = mix(pk(uA), pk(uB), k);
          float burst = sin(k*3.1416);
          p += vec3(sin(p.y*.3+uT*.7+rnd*6.28), cos(p.x*.25+uT*.6+rnd*3.1), sin(p.z*.3+uT*.5+rnd*9.)) * (.18 + 3.*burst);
          vec3 dm = p - uM; float dd = length(dm.xy); p.xy += normalize(dm.xy+.001) * smoothstep(6.,0.,dd) * 2.6;
          vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv;
          float dof = abs(-mv.z - uF);
          vR = step(.972, rnd);
          gl_PointSize = uPR * (1.4 + rnd*1.2 + vR*1.2 + dof*.55) * (30./-mv.z);
          vA = (.55 + rnd*.4) / (1. + dof*.22); }`,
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
    return { sc, frame(t) { if (t - t0 > 6.5) { t0 = t; U.uA.value = cur; cur = (cur + 1) % gens.length; U.uB.value = cur; }
      U.uK.value = Math.min(1, (t - t0) / 2.8); U.uT.value = t; U.uM.value.set(sm.x * 19, sm.y * 11, 0);
      cloud.rotation.y = t * .06 + skS * 2.4; cloud.rotation.x = .25 + sm.y * .15 - skS * .6; cloud.position.x = MOB ? 0 : 6; } };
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

  const MODES = [P, S, G];
  let mode = 0;
  const size = () => { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size();
  const loop = now => { const t = RM ? 4 : now / 1000; sm.lerp(mouse, .045); skS += (sk - skS) * .06;
    MODES[mode].frame(t); cam.position.set(sm.x * 1.6, sm.y * 1.1, 32); cam.lookAt(0, 0, 0); ren.render(MODES[mode].sc, cam); if (!RM) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return { set(m) { mode = m; if (RM) requestAnimationFrame(loop); } };
}
