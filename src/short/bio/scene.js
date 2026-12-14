// Renderer for the biography shorts: one shot per narration line (or several), each with its own set,
// light mood, camera move, avatars (looks, actions, faces, hand props), props and effects.
// createBio(container, { choreo }) -> { ready, renderAt(t), setSize(w, h), renderer }  (same as ../scene.js)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { loadEmbeddedGltf } from '../../load-gltf.js';
import { BONES } from '../choreo.js';
import { PROPS } from './props.js';
import { SETS } from './sets.js';
import { ACC, buildFaces, parseToken, DEFAULT_COLORS } from './looks.js';
import { ACTIONS } from './actions.js';

export const FLASH_SLOTS = 40;
const D2R = Math.PI / 180;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const io = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
const snap = (u) => 1 - (1 - u) ** 5;
function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------------------------------------------------------------- light moods
export const MOODS = {
  day: { sky: ['#5fb0ff', '#d6eeff'], fog: ['#cfe6ff', 0.005], hemi: ['#ffffff', '#6a7a5a', 1.1], key: ['#fff3e0', 950, [8, 22, 14], 0.6], fill: 0.7, rim: ['#ffffff', '#ffffff', 120], exp: 1.0, clouds: true },
  sunset: { sky: ['#ff7a3a', '#ffd59a'], fog: ['#f0b080', 0.006], hemi: ['#ffd0a0', '#5a3a4a', 0.8], key: ['#ffb070', 950, [-12, 10, 8], 0.6], fill: 0.4, rim: ['#ff8a4a', '#ffd08a', 260], exp: 1.0, clouds: true },
  indoor: { sky: ['#2a2420', '#3a3028'], fog: ['#2a2420', 0.004], hemi: ['#fff0dc', '#4a3a30', 0.9], key: ['#fff0d8', 900, [5, 16, 13], 0.55], fill: 0.6, rim: ['#ffd8a8', '#a8c8ff', 160], exp: 1.05 },
  night: { sky: ['#040714', '#16204a'], fog: ['#0a1028', 0.01], hemi: ['#6a7cc8', '#101018', 0.45], key: ['#b8c8ff', 700, [-6, 18, 10], 0.5], fill: 0.25, rim: ['#4a6aff', '#c84aff', 300], exp: 1.0, stars: true },
  sad: { sky: ['#141a26', '#2e3848'], fog: ['#1e2634', 0.012], hemi: ['#8a9ab8', '#151820', 0.45], key: ['#c8d8ff', 520, [4, 18, 10], 0.45], fill: 0.25, rim: ['#5a7ab8', '#3a4a7a', 180], exp: 0.95, sat: 0.55 },
  dark: { sky: ['#030305', '#0a0a10'], fog: ['#050508', 0.02], hemi: ['#6a6a8a', '#000000', 0.12], key: ['#fff4e0', 1300, [0, 20, 4], 0.32], fill: 0.05, rim: ['#4a5a8a', '#4a5a8a', 120], exp: 1.0, beam: true },
  stage: { sky: ['#0d0618', '#1a0b2e'], fog: ['#1a0b2e', 0.01], hemi: ['#b9a4ff', '#1a0d24', 0.5], key: ['#fff4e6', 1000, [3, 16, 11], 0.45], fill: 0.4, rim: ['#ff3fa4', '#2fd6ff', 520], exp: 1.05, beam: true },
  gold: { sky: ['#2a1238', '#8a4a1a'], fog: ['#3a1a2a', 0.008], hemi: ['#ffd8a0', '#2a1020', 0.7], key: ['#fff0c8', 1050, [4, 16, 11], 0.5], fill: 0.5, rim: ['#ffc23f', '#ff6ab8', 480], exp: 1.08 },
  prison: { sky: ['#141816', '#22281f'], fog: ['#181c18', 0.012], hemi: ['#a8b8a0', '#101410', 0.5], key: ['#d8e8ff', 700, [6, 18, 6], 0.4], fill: 0.3, rim: ['#6a8a7a', '#6a7a8a', 160], exp: 0.95, sat: 0.6 },
  hospital: { sky: ['#dde8ee', '#f4f8fa'], fog: ['#e8f0f4', 0.005], hemi: ['#ffffff', '#a8b8c0', 1.0], key: ['#f0f8ff', 800, [4, 18, 12], 0.6], fill: 0.7, rim: ['#c8e0ff', '#ffffff', 120], exp: 1.0, sat: 0.75 },
  ocean: { sky: ['#3aa0ff', '#c8ecff'], fog: ['#bde4ff', 0.004], hemi: ['#ffffff', '#2a6a8a', 1.15], key: ['#fff8e8', 1000, [10, 24, 12], 0.6], fill: 0.6, rim: ['#ffffff', '#bff0ff', 140], exp: 1.0, clouds: true },
  storm: { sky: ['#1a1e26', '#3a4250'], fog: ['#2a3038', 0.014], hemi: ['#8a94a8', '#101216', 0.5], key: ['#c8d0e0', 500, [4, 20, 10], 0.5], fill: 0.3, rim: ['#5a6a8a', '#5a6a8a', 150], exp: 0.95, sat: 0.6 },
  warm: { sky: ['#3a2010', '#6a4020'], fog: ['#3a2818', 0.006], hemi: ['#ffd8a8', '#3a2010', 0.85], key: ['#ffcc88', 950, [6, 16, 12], 0.55], fill: 0.5, rim: ['#ff9a4a', '#ffd08a', 220], exp: 1.05 },
};
function gradientTexture([top, bottom]) {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, top); grd.addColorStop(1, bottom);
  g.fillStyle = grd; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------- the colour grade (display space)
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, sat: { value: 1 }, sepia: { value: 0 }, grain: { value: 0.03 }, vig: { value: 0.35 },
    flicker: { value: 0 }, fade: { value: 0 }, fadeColor: { value: new THREE.Color('#000') }, time: { value: 0 }, scratch: { value: 0 }, flash: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, sepia, grain, vig, flicker, fade, time, scratch, flash; uniform vec3 fadeColor; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(vec3(l), c.rgb, sat);
      vec3 sep = vec3(l * 1.07, l * 0.9, l * 0.68);
      c.rgb = mix(c.rgb, sep, sepia);
      c.rgb += (h(vUv * 913.0 + time) - 0.5) * grain;
      c.rgb *= 1.0 - flicker * (0.5 + 0.5 * sin(time * 97.0)) * 0.12;
      float sx = h(vec2(floor(time * 24.0), 3.1));
      c.rgb = mix(c.rgb, c.rgb * 0.55, scratch * step(abs(vUv.x - sx), 0.0016) * step(0.55, h(vec2(floor(time * 24.0), 7.7))));
      vec2 d = vUv - 0.5; c.rgb *= 1.0 - vig * dot(d, d) * 1.6;
      c.rgb = mix(c.rgb, fadeColor, fade);
      c.rgb = mix(c.rgb, vec3(1.0), flash);
      gl_FragColor = c;
    }`,
};
const GRADES = {
  bw: { sat: 0, sepia: 0, grain: 0.09, flicker: 1, scratch: 1, vig: 0.7 },
  sepia: { sat: 0.2, sepia: 0.85, grain: 0.06, flicker: 0.4, scratch: 0.4, vig: 0.6 },
  memory: { sat: 0.45, sepia: 0.35, grain: 0.05, flicker: 0, scratch: 0, vig: 0.55 },
};

export function createBio(container, { pixelRatio = Math.min(devicePixelRatio, 2), choreo } = {}) {
  const shots = choreo.shots;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#000', 0.01);
  const camera = new THREE.PerspectiveCamera(32, 9 / 16, 0.1, 600);

  // ---- lights
  const hemi = new THREE.HemisphereLight('#fff', '#333', 1);
  const key = new THREE.SpotLight('#fff', 900, 0, 0.5, 0.55, 2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 90;
  const keyTarget = new THREE.Object3D();
  key.target = keyTarget;
  const rimL = new THREE.SpotLight('#fff', 300, 60, 0.7, 0.7, 2);
  const rimR = new THREE.SpotLight('#fff', 300, 60, 0.7, 0.7, 2);
  rimL.target = rimR.target = keyTarget;
  const fill = new THREE.DirectionalLight('#9fb8ff', 0.5);
  fill.position.set(-6, 5, 10);
  scene.add(hemi, key, keyTarget, rimL, rimR, fill);
  const bgCache = {};

  // sky decorations
  const clouds = new THREE.Group();
  const cr = rng(5);
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(30 + cr() * 30, 5 + cr() * 4, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }));
    c.position.set(-160 + i * 34 + cr() * 10, 70 + cr() * 40, -260 - cr() * 60);
    clouds.add(c);
  }
  scene.add(clouds);
  const starGeo = new THREE.BufferGeometry();
  const sp = [];
  const sr = rng(9);
  for (let i = 0; i < 700; i++) sp.push((sr() - 0.5) * 900, 40 + sr() * 300, -300 - sr() * 100);
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false }));
  scene.add(stars);

  // light beam cone (dark/stage moods): from above onto the hero
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { color: { value: new THREE.Color('#fff4e0') }, strength: { value: 0.12 } },
    vertexShader: 'varying float vH; varying vec3 vN; varying vec3 vV; void main(){ vH = -position.y; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 color; uniform float strength; varying float vH; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float fade = clamp(1. - vH/22., 0., 1.); gl_FragColor = vec4(color * strength * edge * (0.25 + fade*0.75), 1.); }',
  });
  const beamGeo = new THREE.CylinderGeometry(0.2, 3.2, 22, 32, 1, true);
  beamGeo.translate(0, -11, 0);
  const beam = new THREE.Mesh(beamGeo, beamMat);
  scene.add(beam);

  // ---- effects
  const starSprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.2, 'rgba(255,240,200,0.9)'); grd.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath();
    g.moveTo(64, 0); g.lineTo(70, 58); g.lineTo(128, 64); g.lineTo(70, 70); g.lineTo(64, 128); g.lineTo(58, 70); g.lineTo(0, 64); g.lineTo(58, 58); g.closePath(); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const NP = 160;
  const pr = rng(99);
  const dirs = Array.from({ length: NP }, () => { const a = pr() * 6.283, e = pr() * 1.2 - 0.25, s = 3 + pr() * 6; return [Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + 2.5, Math.sin(a) * Math.cos(e) * s, pr()]; });
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NP * 3), 3));
  const burst = new THREE.Points(burstGeo, new THREE.PointsMaterial({ map: starSprite, size: 0.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffe9b0' }));
  burst.frustumCulled = false;
  scene.add(burst);
  const impact = new THREE.Sprite(new THREE.SpriteMaterial({ map: starSprite, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#fff3c0' }));
  scene.add(impact);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 64), new THREE.MeshBasicMaterial({ color: '#fff1c4', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  // confetti / money
  const NC = 300, cf = rng(77);
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC);
  const cdata = Array.from({ length: NC }, () => ({ x: cf() * 22 - 11, z: cf() * 12 - 5, y0: 12 + cf() * 8, v: 2.2 + cf() * 1.8, sway: cf() * 6, spin: 2 + cf() * 6 }));
  confetti.frustumCulled = false;
  scene.add(confetti);
  const money = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.9, 0.42), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, color: '#8fcf7f', roughness: 0.8 }), 90);
  money.frustumCulled = false;
  scene.add(money);
  const PALETTES = { party: ['#ff4fb8', '#ffd23f', '#3fe0ff', '#ffffff', '#8b5cff'], gold: ['#ffd23f', '#ffe9a0', '#f5b300', '#ffffff'], usa: ['#e74c3c', '#ffffff', '#2d5bd6'], petals: ['#ff8ab0', '#ffd0e0', '#ff5a8a', '#ffffff'] };
  // rain
  const NR = 700, rr = rng(31);
  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), new THREE.MeshBasicMaterial({ color: '#a8c0e8', transparent: true, opacity: 0.55 }), NR);
  const rdata = Array.from({ length: NR }, () => [rr() * 40 - 20, rr() * 24, rr() * 30 - 12, 0.8 + rr() * 0.4]);
  rain.frustumCulled = false;
  scene.add(rain);
  // dust motes in light
  const NM = 140, mr = rng(55);
  const motesGeo = new THREE.BufferGeometry();
  const mbase = Array.from({ length: NM }, () => [mr() * 10 - 5, mr() * 9, mr() * 8 - 3, mr() * 6]);
  motesGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NM * 3), 3));
  const motes = new THREE.Points(motesGeo, new THREE.PointsMaterial({ map: starSprite, size: 0.12, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff0d0', opacity: 0.6 }));
  motes.frustumCulled = false;
  scene.add(motes);
  // paparazzi flashes
  const fr = rng(321);
  const flashSprites = Array.from({ length: FLASH_SLOTS }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starSprite, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.userData.base = [fr() * 20 - 10, 1 + fr() * 5, 4 + fr() * 6];
    s.scale.setScalar(1.6 + fr() * 1.0);
    scene.add(s);
    return s;
  });
  const flashLight = new THREE.PointLight('#ffffff', 0, 40, 1.5);
  scene.add(flashLight);
  // fireworks: a few bursts high in the sky
  const NF = 6, NFP = 70;
  const fwGeo = new THREE.BufferGeometry();
  fwGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NF * NFP * 3), 3));
  fwGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(NF * NFP * 3), 3));
  const fireworks = new THREE.Points(fwGeo, new THREE.PointsMaterial({ map: starSprite, size: 1.1, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  fireworks.frustumCulled = false;
  scene.add(fireworks);
  const fwr = rng(4242);
  const fwDirs = Array.from({ length: NF * NFP }, () => { const a = fwr() * 6.283, b = Math.acos(2 * fwr() - 1); return [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; });
  const fwCols = ['#ff4f6f', '#ffd23f', '#3fe0ff', '#9f6bff', '#6fff8f', '#ffffff'].map((c) => new THREE.Color(c));
  // sparkle twinkles around the hero (fame)
  const NS = 40, sr2 = rng(808);
  const sparkGeo = new THREE.BufferGeometry();
  const sbase = Array.from({ length: NS }, () => [sr2() * 6 - 3, sr2() * 6, sr2() * 4 - 1, sr2() * 6.28]);
  sparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NS * 3), 3));
  const sparkles = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ map: starSprite, size: 0.7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff2b0' }));
  sparkles.frustumCulled = false;
  scene.add(sparkles);

  // ---- post
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.3, 0.4, 0.95);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);

  function setSize(w, h) {
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- build
  const nActors = Math.max(1, ...shots.map((s) => (s.actors || []).length));
  const pool = [];
  const setCache = new Map();
  const lookOf = (spec) => (typeof spec === 'string' ? choreo.looks[spec] || (() => { throw new Error(`unknown look ${spec}`); })() : spec || {});

  function buildSet(sh) {
    const name = sh.set || 'void';
    const k = JSON.stringify([name, sh.setOpts || {}]);
    if (!setCache.has(k)) {
      if (!SETS[name]) throw new Error(`unknown set ${name}`);
      const g = SETS[name](sh.setOpts || {});
      g.visible = false;
      scene.add(g);
      setCache.set(k, g);
    }
    return setCache.get(k);
  }
  function makeProp(spec) {
    const [name, opts] = Array.isArray(spec) ? spec : [spec, {}];
    if (!PROPS[name]) throw new Error(`unknown prop ${name}`);
    return PROPS[name](opts || {});
  }

  const ready = (async () => {
    try { await document.fonts.load('80px "Luckiest Guy"'); } catch (e) { /* canvas text falls back */ }
    const gltf = await loadEmbeddedGltf('./models/star.gltf.json');
    const base = gltf.scene;
    let skinColor = '#f5cd30';
    base.traverse((o) => { if (o.isMesh && o.material.name === 'Skin') skinColor = '#' + o.material.color.getHexString(THREE.SRGBColorSpace); });
    // every token used anywhere in the story, so each avatar can wear any look
    const tokens = new Set();
    const addLook = (l) => (lookOf(l).acc || []).forEach((t) => tokens.add(t));
    Object.values(choreo.looks).forEach(addLook);
    shots.forEach((sh) => (sh.actors || []).forEach((a) => { if (Array.isArray(a.look)) a.look.forEach(([, l]) => addLook(l)); else addLook(a.look); }));
    const keyOf = new Map([...tokens].map((t) => [t, parseToken(t)]));
    const uniqueKeys = [...new Set([...keyOf.values()].map((p) => p.key))];
    for (let i = 0; i < nActors; i++) {
      const o = i === 0 ? base : cloneSkinned(base);
      const mats = {};
      o.traverse((m) => {
        if (!m.isMesh) return;
        m.castShadow = m.receiveShadow = true;
        m.frustumCulled = false;
        if (i > 0) m.material = m.material.clone();
        mats[m.material.name] = m.material;
        if (m.material.name === 'EyeShine') { m.material.emissive = new THREE.Color('#fff'); m.material.emissiveIntensity = 0.6; }
      });
      o.getObjectByName('OutfitStar').visible = false;
      const bones = Object.fromEntries(BONES.map((b) => [b, o.getObjectByName(b)]));
      const acc = {};
      for (const key of uniqueKeys) {
        const { type, variant } = parseToken(key);
        if (!ACC[type]) throw new Error(`unknown accessory ${type}`);
        const m = new THREE.MeshStandardMaterial({ color: DEFAULT_COLORS[type] || '#333', roughness: type === 'shades' ? 0.2 : 0.7 });
        const parts = ACC[type](variant, m);
        parts.forEach(([b, mesh]) => { mesh.visible = false; bones[b].add(mesh); });
        acc[key] = { parts, m, type };
      }
      const faces = buildFaces(skinColor);
      Object.values(faces).forEach((f) => bones.Head.add(f));
      o.visible = false;
      scene.add(o);
      pool.push({ o, bones, mats, acc, faces, held: [] });
    }
    // sets, props and hand props for every shot
    shots.forEach((sh) => {
      sh._set = buildSet(sh);
      sh._props = (sh.props || []).map((p) => {
        const obj = makeProp(p.name ? [p.name, p.opts] : p);
        obj.position.set(...(p.at || [0, 0, 0]));
        obj.rotation.set(...(p.rot || [0, p.ry || 0, 0]).map((d) => d * D2R));
        if (p.s) Array.isArray(p.s) ? obj.scale.set(...p.s) : obj.scale.setScalar(p.s);
        obj.visible = false;
        scene.add(obj);
        return { obj, p };
      });
      sh._held = [];
      (sh.actors || []).forEach((a, i) => {
        for (const [side, spec] of Object.entries(a.hold || {})) {
          const [name, opts, place] = Array.isArray(spec) ? spec : [spec, {}, {}];
          const obj = makeProp([name, opts]);
          const pl = place || {};
          obj.position.set(...(pl.pos || [0, -0.4, 0.15]));
          obj.rotation.set(...(pl.rot || [0, 0, 0]).map((d) => d * D2R));
          if (pl.s) obj.scale.setScalar(pl.s);
          obj.visible = false;
          pool[i].bones[side === 'L' ? 'LeftHand' : side === 'R' ? 'RightHand' : side].add(obj);
          sh._held.push({ obj, spec: pl });
        }
      });
    });
  })();

  // ---------------------------------------------------------------- per-frame helpers
  const keyed = (val, sh, t, fallback) => { // value or [[spec, value], ...] -> current value
    if (!Array.isArray(val) || !Array.isArray(val[0])) return val ?? fallback;
    let cur = val[0][1];
    for (const [spec, v] of val) if (t >= sh.T(spec)) cur = v;
    return cur;
  };
  const lerpKeys = (keys, sh, t) => { // [[spec, number|array, ease?], ...] interpolated
    const ks = keys.map(([spec, v, e]) => [sh.T(spec), v, e]);
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) {
      if (t <= ks[i][0]) {
        const u = (t - ks[i - 1][0]) / Math.max(1e-6, ks[i][0] - ks[i - 1][0]);
        const k = (ks[i][2] === 'lin' ? (x) => x : ks[i][2] === 'snap' ? snap : io)(u);
        const a = ks[i - 1][1], b = ks[i][1];
        return Array.isArray(a) ? a.map((x, j) => x + (b[j] - x) * k) : a + (b - a) * k;
      }
    }
    return ks[ks.length - 1][1];
  };
  function actionAt(a, sh, t) {
    const seq = typeof a.do === 'string' || !a.do ? [[0, a.do || 'idle', a.opts]] : a.do;
    const starts = seq.map(([spec]) => sh.T(spec));
    let k = 0;
    for (let i = 0; i < seq.length; i++) if (t >= starts[i]) k = i;
    const run = (i) => {
      const [, name, opts] = seq[i];
      const fn = ACTIONS[name];
      if (!fn) throw new Error(`unknown action ${name}`);
      return fn(Math.max(0, t - starts[i]) + (i === 0 ? (a.phase || 0) : 0), opts || a.opts || {});
    };
    const cur = run(k);
    const blend = k > 0 ? clamp01((t - starts[k]) / (seq[k][3] ?? 0.25)) : 1;
    if (blend >= 1) return cur;
    const prev = run(k - 1);
    const w = io(blend);
    const pose = {};
    for (const b of new Set([...Object.keys(prev.pose), ...Object.keys(cur.pose)])) {
      const p = prev.pose[b] || [0, 0, 0], c = cur.pose[b] || [0, 0, 0];
      pose[b] = p.map((x, j) => x + (c[j] - x) * w);
    }
    const mix = (f) => { const p = (prev.root && prev.root[f]) || [0, 0, 0], c = (cur.root && cur.root[f]) || [0, 0, 0]; return p.map((x, j) => x + (c[j] - x) * w); };
    return { pose, root: { pos: mix('pos'), rot: mix('rot'), pivot: (cur.root || {}).pivot } };
  }

  const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
  const tmpColor = new THREE.Color();
  function applyActor(av, a, sh, t) {
    const look = lookOf(keyed(a.look, sh, t, {}));
    av.mats.Shirt && av.mats.Shirt.color.set(look.shirt || '#3a6fd8');
    av.mats.Pants && av.mats.Pants.color.set(look.pants || '#2a2a33');
    if (look.skin) av.mats.Skin.color.set(look.skin);
    // accessories
    const want = new Map();
    for (const tok of look.acc || []) { const p = parseToken(tok); want.set(p.key, p); }
    for (const [k, A] of Object.entries(av.acc)) {
      const p = want.get(k);
      A.parts.forEach(([, m]) => (m.visible = !!p));
      if (p) A.m.color.set(p.color || DEFAULT_COLORS[A.type] || '#333');
    }
    // bone scale (missing arm)
    const noArm = want.has('noarmL:');
    av.bones.LeftUpperArm.scale.set(1, noArm ? 0.34 : 1, 1);
    av.bones.LeftLowerArm.scale.setScalar(noArm ? 0.001 : 1);
    // face
    const face = keyed(a.face, sh, t, look.face || 'smirk');
    for (const [n, g] of Object.entries(av.faces)) {
      g.visible = n === face;
      if (g.visible && n === 'cry') g.children.forEach((c) => { if (c.userData.tear !== undefined) c.position.y = 0.56 - ((t * 0.5 + c.userData.tear * 0.5) % 1) * 0.36; });
    }
    // pose
    const { pose, root } = actionAt(a, sh, t);
    for (const b of BONES) {
      if (b === 'Root') continue;
      const r = pose[b] || [0, 0, 0];
      av.bones[b].quaternion.setFromEuler(_e.set(r[0] * D2R, r[1] * D2R, r[2] * D2R));
    }
    // root: place, yaw, then the action's local offset/rotation
    const at = a.path ? lerpKeys(a.path, sh, t) : a.to ? lerpKeys([[a.move ? a.move[0] : 0, a.at || [0, 0, 0]], [a.move ? a.move[1] : 'end', a.to, a.ease || 'lin']], sh, t) : a.at || [0, 0, 0];
    const yaw = Array.isArray(a.yaw) ? lerpKeys(a.yaw, sh, t) : a.yaw || 0;
    const scale = a.scale || look.scale || 1;
    const rp = (root && root.pos) || [0, 0, 0], rr = (root && root.rot) || [0, 0, 0];
    _q.setFromEuler(_e.set(0, yaw * D2R, 0));
    _q2.setFromEuler(_e.set(rr[0] * D2R, rr[1] * D2R, rr[2] * D2R));
    _v.set(rp[0], rp[1], rp[2]).multiplyScalar(scale).applyQuaternion(_q);
    if (root && root.pivot) { // rotate about a point above the feet (flips)
      _v2.set(0, root.pivot * scale, 0);
      const r2 = _v2.clone().applyQuaternion(_q2);
      _v.add(_v2.sub(r2).applyQuaternion(_q));
    }
    const R = av.bones.Root;
    R.position.set(at[0] + _v.x, at[1] + _v.y, at[2] + _v.z);
    R.quaternion.copy(_q).multiply(_q2);
    av.o.scale.setScalar(1);
    R.scale.setScalar(scale);
  }

  function cameraAt(sh, t) {
    const c = sh.cam || {};
    const u = clamp01((t - sh.t0) / Math.max(0.01, sh.t1 - sh.t0));
    camera.fov = c.fov || 32;
    if (c.from) {
      const from = c.to ? lerpKeys([[0, c.from], ['end', c.to, c.ease || 'io']], sh, t) : c.from;
      const look = c.lookTo ? lerpKeys([[0, c.look], ['end', c.lookTo, c.ease || 'io']], sh, t) : c.look || [0, 3, 0];
      camera.position.set(...from);
      camera.lookAt(...look);
    } else {
      let at = c.at || [0, 3, 0];
      if (c.follow !== undefined) { const R = pool[c.follow].bones.Root.position; at = [R.x + (c.at ? c.at[0] : 0), (c.at ? c.at[1] : 3), R.z + (c.at ? c.at[2] : 0)]; }
      let dist = c.dist || 12, yaw = c.yaw || 0, pitch = c.pitch ?? 6;
      let tx = at[0], ty = at[1], tz = at[2];
      const amt = c.amt;
      const k = c.ease === 'lin' ? u : io(u);
      switch (c.move || 'push') {
        case 'push': dist *= 1 - (amt ?? 0.16) * k; break;
        case 'pull': dist *= 1 + (amt ?? 0.25) * k; break;
        case 'orbit': yaw += (amt ?? 28) * k; break;
        case 'pan': tx += (amt ?? 3) * (k - 0.5); break;
        case 'rise': pitch += (amt ?? 18) * k; ty += (amt ?? 18) * 0.05 * k; break;
        case 'drop': pitch -= (amt ?? 18) * k; break;
        case 'crash': dist *= 1 - (amt ?? 0.4) * snap(clamp01((t - sh.t0) / 0.35)); break;
        case 'tilt': ty += (amt ?? 4) * k; break;
        default: break;
      }
      const cp = Math.cos(pitch * D2R);
      camera.position.set(tx + Math.sin(yaw * D2R) * cp * dist, ty + Math.sin(pitch * D2R) * dist, tz + Math.cos(yaw * D2R) * cp * dist);
      camera.lookAt(tx, ty, tz);
    }
    // handheld drift + shakes
    let sh2 = c.shake || 0;
    for (const f of sh.fx || []) if (f.type === 'shake' || f.type === 'impact') { const ft = t - sh.T(f.at); if (ft > 0 && ft < 0.5) sh2 += Math.exp(-ft * 10) * (f.amt ?? 0.25); }
    camera.position.x += Math.sin(t * 0.9) * 0.04 + Math.sin(t * 61) * sh2;
    camera.position.y += Math.sin(t * 0.7 + 1) * 0.03 + Math.sin(t * 53 + 2) * sh2;
    camera.rotation.z += (c.roll || 0) * D2R;
    camera.updateProjectionMatrix();
  }

  function applyMood(sh, t) {
    const M = { ...MOODS[sh.mood || 'indoor'], ...(sh.moodOpts || {}) };
    const bk = M.sky.join();
    if (!bgCache[bk]) bgCache[bk] = gradientTexture(M.sky);
    scene.background = bgCache[bk];
    scene.fog.color.set(M.fog[0]);
    scene.fog.density = sh.fogDensity ?? M.fog[1];
    hemi.color.set(M.hemi[0]); hemi.groundColor.set(M.hemi[1]); hemi.intensity = M.hemi[2] * 0.55;
    key.color.set(M.key[0]); key.angle = M.key[3];
    const focus = sh.focus || (pool[0] && sh.actors && sh.actors.length ? (() => { const p = pool[0].bones.Root.position; return [p.x, 0, p.z]; })() : [0, 0, 0]);
    keyTarget.position.set(focus[0], focus[1] + 2, focus[2]);
    key.position.set(focus[0] + M.key[2][0], M.key[2][1], focus[2] + M.key[2][2]);
    key.intensity = (M.key[1] * key.position.distanceToSquared(keyTarget.position)) / 340; // same brightness at any distance
    rimL.color.set(M.rim[0]); rimR.color.set(M.rim[1]); rimL.intensity = rimR.intensity = M.rim[2];
    rimL.position.set(focus[0] - 8, 10, focus[2] - 7); rimR.position.set(focus[0] + 8, 10, focus[2] - 7);
    fill.intensity = M.fill;
    renderer.toneMappingExposure = M.exp;
    clouds.visible = !!M.clouds && !sh.noSky;
    stars.visible = !!M.stars && !sh.noSky;
    beam.visible = !!(sh.beam ?? M.beam);
    if (beam.visible) { beam.position.set(focus[0], 22, focus[2] + 0.5); beamMat.uniforms.strength.value = sh.beamStrength ?? 0.12; }
    const G = { sat: M.sat ?? 1, sepia: 0, grain: 0.03, flicker: 0, scratch: 0, vig: 0.4, ...(GRADES[sh.grade || choreo.grade] || {}) };
    for (const [k, v] of Object.entries(G)) grade.uniforms[k].value = v;
    grade.uniforms.time.value = t;
    // fades
    let fade = 0, fc = '#000';
    for (const f of sh.fx || []) {
      if (f.type === 'fadeout') { fade = Math.max(fade, clamp01((t - sh.T(f.at)) / (f.dur || 0.6))); fc = f.color || '#000'; }
      if (f.type === 'fadein') { fade = Math.max(fade, 1 - clamp01((t - sh.T(f.at ?? 0)) / (f.dur || 0.6))); fc = f.color || '#000'; }
    }
    grade.uniforms.fade.value = fade;
    grade.uniforms.fadeColor.value.set(fc);
    let flash = 0;
    for (const f of sh.fx || []) if (f.type === 'whiteflash' || f.type === 'lightning') { const ft = t - sh.T(f.at); if (ft > 0) flash = Math.max(flash, Math.exp(-ft * (f.type === 'lightning' ? 9 : 5)) * (f.amt ?? 0.8)); }
    grade.uniforms.flash.value = flash;
  }

  const cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), ce = new THREE.Euler(), cv = new THREE.Vector3(), cs = new THREE.Vector3(1, 1, 1);
  function fxAt(sh, t) {
    const list = sh.fx || [];
    const heroPos = () => { const p = pool[0].bones.Root.position; return [p.x, p.y, p.z]; };
    const posOf = (f) => (f.pos ? f.pos : f.actor !== undefined ? (() => { const p = pool[f.actor].bones.Root.position; return [p.x, p.y + (f.y ?? 3), p.z]; })() : (() => { const p = heroPos(); return [p[0], 3, p[2]]; })());
    // burst
    const b = list.find((f) => f.type === 'burst' && t >= sh.T(f.at) && t - sh.T(f.at) < 1.5);
    burst.visible = !!b;
    if (b) {
      const bt = t - sh.T(b.at), c = posOf(b);
      const arr = burstGeo.attributes.position.array;
      for (let i = 0; i < NP; i++) {
        const [dx, dy, dz, delay] = dirs[i];
        const s = bt - delay * 0.08;
        if (s < 0 || s > 1.4) { arr[i * 3 + 1] = -100; continue; }
        const drag = (1 - Math.exp(-s * 3)) / 3;
        arr[i * 3] = c[0] + dx * drag; arr[i * 3 + 1] = c[1] + dy * drag - 2.2 * s * s; arr[i * 3 + 2] = c[2] + dz * drag;
      }
      burstGeo.attributes.position.needsUpdate = true;
      burst.material.opacity = Math.max(0, 1 - bt / 1.4);
      burst.material.color.set(b.color || '#ffe9b0');
    }
    // impact star + ring
    const im = list.filter((f) => f.type === 'impact' && t >= sh.T(f.at)).pop();
    const it = im ? t - sh.T(im.at) : -1;
    impact.visible = it >= 0 && it < 0.35;
    ring.visible = it >= 0 && it < 0.6 && !im.noRing;
    if (im) {
      const c = posOf(im);
      impact.position.set(c[0], c[1], c[2] + 0.8);
      const s = Math.sin(clamp01(it / 0.35) * Math.PI) * (im.size || 3);
      impact.scale.set(s, s, 1);
      ring.position.set(c[0], (im.ringY ?? 0.05), c[2]);
      ring.scale.setScalar(1 + it * 10);
      ring.material.opacity = Math.max(0, 0.9 * (1 - it / 0.6));
    }
    // confetti / money
    const cfx = list.find((f) => (f.type === 'confetti') && t >= sh.T(f.at));
    confetti.visible = !!cfx && cfx.palette !== 'money';
    money.visible = !!cfx && cfx.palette === 'money';
    if (cfx) {
      const ct = t - sh.T(cfx.at);
      const c = cfx.pos || [heroPos()[0], 0, heroPos()[2]];
      if (cfx.palette === 'money') {
        for (let i = 0; i < 90; i++) {
          const d = cdata[i];
          cv.set(c[0] + d.x * 0.7 + Math.sin(ct * 1.5 + d.sway) * 0.8, (cfx.y0 ?? 0) + d.y0 - d.v * 0.6 * ct, c[2] + d.z * 0.6);
          cq.setFromEuler(ce.set(Math.sin(ct * 2 + d.sway) * 0.8, ct * d.spin * 0.3, Math.sin(ct * 1.3 + d.spin) * 0.6));
          money.setMatrixAt(i, cm.compose(cv, cq, cs));
        }
        money.instanceMatrix.needsUpdate = true;
      } else {
        const pal = (PALETTES[cfx.palette || 'party'] || PALETTES.party).map((x) => new THREE.Color(x));
        for (let i = 0; i < NC; i++) {
          const d = cdata[i];
          confetti.setColorAt(i, pal[i % pal.length]);
          cv.set(c[0] + d.x + Math.sin(ct * 2 + d.sway) * 0.6, (cfx.y0 ?? 0) + d.y0 - d.v * ct, c[2] + d.z);
          cq.setFromEuler(ce.set(ct * d.spin, ct * d.spin * 0.7, d.sway));
          confetti.setMatrixAt(i, cm.compose(cv, cq, cs));
        }
        confetti.instanceMatrix.needsUpdate = true;
        confetti.instanceColor.needsUpdate = true;
      }
    }
    // rain
    const rf = list.find((f) => f.type === 'rain');
    rain.visible = !!rf;
    if (rf) {
      rain.material.color.set(rf.color || '#a8c0e8');
      const c = rf.pos || [camera.position.x, 0, camera.position.z - 14];
      for (let i = 0; i < NR; i++) {
        const [x, y, z, v] = rdata[i];
        const yy = (((y - t * 22 * v) % 24) + 24) % 24;
        rain.setMatrixAt(i, cm.compose(cv.set(c[0] + x, yy, c[2] + z), cq.identity(), cs));
      }
      rain.instanceMatrix.needsUpdate = true;
    }
    // dust motes
    const mf = list.find((f) => f.type === 'motes');
    motes.visible = !!mf;
    if (mf) {
      const c = mf.pos || heroPos();
      const arr = motesGeo.attributes.position.array;
      mbase.forEach(([x, y, z, ph], i) => { arr[i * 3] = c[0] + x + Math.sin(t * 0.3 + ph) * 0.4; arr[i * 3 + 1] = ((y + t * 0.25 + ph) % 9); arr[i * 3 + 2] = c[2] + z + Math.cos(t * 0.25 + ph) * 0.4; });
      motesGeo.attributes.position.needsUpdate = true;
    }
    // sparkles
    const spf = list.find((f) => f.type === 'sparkle' && t >= sh.T(f.at ?? 0));
    sparkles.visible = !!spf;
    if (spf) {
      const c = spf.pos || heroPos();
      const arr = sparkGeo.attributes.position.array;
      sbase.forEach(([x, y, z, ph], i) => { const on = Math.sin(t * 5 + ph * 3) > 0.3; arr[i * 3] = c[0] + x; arr[i * 3 + 1] = on ? c[1] + y : -100; arr[i * 3 + 2] = c[2] + z; });
      sparkGeo.attributes.position.needsUpdate = true;
      sparkles.material.size = 0.5 + 0.3 * Math.sin(t * 9);
    }
    // fireworks
    const ff = list.find((f) => f.type === 'fireworks' && t >= sh.T(f.at ?? 0));
    fireworks.visible = !!ff;
    if (ff) {
      const p = fwGeo.attributes.position.array, col = fwGeo.attributes.color.array;
      const c = ff.pos || [0, 22, -30];
      const t0 = sh.T(ff.at ?? 0);
      for (let k = 0; k < NF; k++) {
        const st = t0 + k * 0.45, lt = t - st;
        const cx = c[0] + ((k * 37) % 13) * 3 - 18, cy = c[1] + ((k * 17) % 7), cz = c[2] - ((k * 11) % 5) * 3;
        for (let j = 0; j < NFP; j++) {
          const i = k * NFP + j, d = fwDirs[i];
          const on = lt > 0 && lt < 1.6;
          const r = (1 - Math.exp(-lt * 3)) * 7;
          p[i * 3] = on ? cx + d[0] * r : 0; p[i * 3 + 1] = on ? cy + d[1] * r - lt * lt * 1.5 : -500; p[i * 3 + 2] = on ? cz + d[2] * r : 0;
          const fadeK = on ? Math.max(0, 1 - lt / 1.6) : 0;
          const cc = fwCols[k % fwCols.length];
          col[i * 3] = cc.r * fadeK; col[i * 3 + 1] = cc.g * fadeK; col[i * 3 + 2] = cc.b * fadeK;
        }
      }
      fwGeo.attributes.position.needsUpdate = true; fwGeo.attributes.color.needsUpdate = true;
    }
    // paparazzi flashes
    const on = new Set(choreo.flashes.filter(([ft]) => t >= ft && t - ft < 1 / 30 + 0.001 && ft >= sh.t0 && ft < sh.t1).map(([, s]) => s));
    const fl = list.find((f) => f.type === 'flashes');
    flashSprites.forEach((s, i) => {
      s.visible = on.has(i);
      if (s.visible) { const o = fl && fl.origin ? fl.origin : [heroPos()[0], 0, heroPos()[2]]; const b2 = s.userData.base; s.position.set(o[0] + b2[0], o[1] + b2[1], o[2] + b2[2] * (fl && fl.depth ? fl.depth : 1)); }
    });
    flashLight.intensity = Math.min(3, on.size) * 45;
    flashLight.position.set(camera.position.x, camera.position.y, camera.position.z - 3);
  }

  // ---------------------------------------------------------------- render one frame
  let lastShot = null;
  function renderAt(t) {
    if (!pool.length) return;
    let sh = shots[0];
    for (const s of shots) if (t >= s.t0) sh = s;
    if (sh !== lastShot) {
      shots.forEach((s) => { s._set.visible = false; s._props.forEach(({ obj }) => (obj.visible = false)); s._held.forEach(({ obj }) => (obj.visible = false)); });
      sh._set.visible = true;
      sh._held.forEach(({ obj }) => (obj.visible = true));
      lastShot = sh;
    }
    const u = t - sh.t0;
    if (sh._set.userData.update) {
      if (sh.hype !== undefined) {
        const h = Array.isArray(sh.hype) ? lerpKeys(sh.hype, sh, t) : sh.hype;
        sh._set.traverse((o) => { if (o.userData && o.userData.hype !== undefined) o.userData.hype = h; });
      }
      sh._set.userData.update(sh.setTime === 'global' ? t : u, t);
    }
    // props (with optional show window / motion / spin)
    sh._props.forEach(({ obj, p }) => {
      obj.visible = p.show ? t >= sh.T(p.show[0]) && (p.show[1] === undefined || t < sh.T(p.show[1])) : true;
      if (p.path) obj.position.set(...lerpKeys(p.path, sh, t));
      if (p.spin) obj.rotation.y = ((p.ry || 0) * D2R) + (t - sh.t0) * p.spin;
      if (p.spinZ) obj.rotation.z = (t - sh.t0) * p.spinZ;
      if (p.bob) obj.position.y = (p.at ? p.at[1] : 0) + Math.sin((t - sh.t0) * 2.5) * p.bob;
      if (p.grow) { const k = snap(clamp01((t - sh.T(p.grow[0])) / (p.grow[1] || 0.4))); obj.scale.setScalar(Math.max(0.001, k * (p.s || 1))); }
    });
    // actors
    const A = sh.actors || [];
    pool.forEach((av, i) => {
      const a = A[i];
      av.o.visible = !!a && (a.show ? t >= sh.T(a.show[0]) && (a.show[1] === undefined || t < sh.T(a.show[1])) : true);
      if (a) applyActor(av, a, sh, t);
    });
    pool.forEach((av) => av.o.updateMatrixWorld(true));
    applyMood(sh, t);
    cameraAt(sh, t);
    fxAt(sh, t);
    composer.render();
  }

  return { ready, renderAt, setSize, renderer };
}
