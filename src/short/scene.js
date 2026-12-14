// The stage, lighting, effects and avatar for the sample short.
// createShort(container, { choreo }) -> { ready: Promise, renderAt(t), setSize(w,h) }
//
// choreo (see choreo.js SAMPLE and stories/*.js):
//   duration, applyPose(bones,t), cameraAt(camera,t), swapT (outfit change time),
//   fx: { burst, land: [times], glint, confetti? }
//   optional: stage(t) 0..1 light level, hype(t) 0..1 crowd excitement,
//             glove(t, handPos, extraHand(i)) -> null | { pos: [x,y,z], spin, scale?, light? }
//             outfit(t) -> 'default' | 'star'   (instead of swapT)
//             visible(t) -> bool                (main avatar shown?)
//             crowd(t) -> bool                  (audience shown?)
//             rim(t) -> [colorL, colorR]        (rim light colours, any THREE.Color input)
//             flashes(t) -> [slot, ...]         (camera flashes going off this frame, slots 0..FLASH_SLOTS-1)
//             extras: [{ tint: { Shirt, Pants }, applyPose(bones,t), visible(t) }]  extra avatars
import * as THREE from 'three';
import { loadEmbeddedGltf } from '../load-gltf.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BONES, SAMPLE } from './choreo.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

export const FLASH_SLOTS = 40;

// Deterministic pseudo-random numbers.
function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function sparkleTexture(dots, seed, size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  const r = rng(seed);
  for (let i = 0; i < dots; i++) {
    const a = 0.35 + r() * 0.65;
    g.fillStyle = `rgba(255,255,255,${a})`;
    const s = 1 + r() * 0.8;
    g.fillRect(r() * size, r() * size, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function starSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,240,200,0.9)');
  grd.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  // four-point glint
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.beginPath();
  g.moveTo(64, 0); g.lineTo(70, 58); g.lineTo(128, 64); g.lineTo(70, 70);
  g.lineTo(64, 128); g.lineTo(58, 70); g.lineTo(0, 64); g.lineTo(58, 58);
  g.closePath();
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A soft, additive light-beam cone (no real volumetrics needed).
function beam(color, from, to, radius) {
  const len = from.distanceTo(to);
  const geo = new THREE.CylinderGeometry(0.15, radius, len, 32, 1, true);
  geo.translate(0, -len / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { color: { value: new THREE.Color(color) }, strength: { value: 0.11 } },
    vertexShader: `varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ vH = -position.y; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 color; uniform float strength; varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float fade = clamp(1. - vH/${len.toFixed(2)}, 0., 1.);
      gl_FragColor = vec4(color * strength * edge * (0.25 + fade*0.75), 1.); }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(from);
  m.lookAt(to);
  m.rotateX(-Math.PI / 2);
  return m;
}

export function createShort(container, { pixelRatio = Math.min(devicePixelRatio, 2), choreo = SAMPLE } = {}) {
  const { applyPose, cameraAt, swapT: SWAP_T, fx: FX } = choreo;
  const lands = [].concat(FX.land || []);
  const stageAt = choreo.stage || (() => 1);
  const hypeAt = choreo.hype || (() => 0.4);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d0618');
  scene.fog = new THREE.FogExp2('#1a0b2e', 0.012);
  const camera = new THREE.PerspectiveCamera(32, 9 / 16, 0.1, 200);

  // ---------------- lights
  scene.add(new THREE.HemisphereLight('#b9a4ff', '#1a0d24', 0.55));
  const key = new THREE.SpotLight('#fff4e6', 900, 40, 0.42, 0.55, 2);
  key.position.set(3, 14, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  scene.add(key, key.target);
  const rimL = new THREE.SpotLight('#ff3fa4', 500, 30, 0.6, 0.7, 2);
  rimL.position.set(-8, 9, -6);
  const rimR = new THREE.SpotLight('#2fd6ff', 500, 30, 0.6, 0.7, 2);
  rimR.position.set(7, 9, -6);
  scene.add(rimL, rimL.target, rimR, rimR.target);
  const fill = new THREE.DirectionalLight('#9fb8ff', 0.5);
  fill.position.set(-6, 4, 8);
  scene.add(fill);

  // ---------------- stage: light-up floor tiles
  const TILE = 1.6, NX = 13, NZ = 6;
  const tileColors = ['#ffffff', '#ff4fb8', '#ffd23f', '#3fe0ff'];
  const tiles = [];
  const tileGeo = new THREE.BoxGeometry(TILE - 0.08, 0.2, TILE - 0.08);
  const rTile = rng(7);
  for (let ix = 0; ix < NX; ix++) {
    for (let iz = 0; iz < NZ; iz++) {
      const color = new THREE.Color(tileColors[(ix + iz * 2) % tileColors.length]);
      const mat = new THREE.MeshStandardMaterial({ color: '#15101f', roughness: 0.18, metalness: 0.2, emissive: color, emissiveIntensity: 0 });
      const m = new THREE.Mesh(tileGeo, mat);
      m.position.set((ix - (NX - 1) / 2) * TILE - 1.2, -0.1, (iz - (NZ - 1) / 2) * TILE);
      m.receiveShadow = true;
      scene.add(m);
      tiles.push({ m, contacts: [], phase: rTile() });
    }
  }
  const under = new THREE.Mesh(new THREE.BoxGeometry(NX * TILE + 1, 0.3, NZ * TILE + 1), new THREE.MeshStandardMaterial({ color: '#07040c', roughness: 0.5 }));
  under.position.set(-1.2, -0.3, 0);
  scene.add(under);
  // Stage front lip with a glowing edge strip.
  const lip = new THREE.Mesh(new THREE.BoxGeometry(NX * TILE + 1, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: '#ff4fb8' }));
  lip.position.set(-1.2, -0.05, (NZ * TILE) / 2 + 0.5);
  scene.add(lip);

  // ---------------- backdrop: marquee bulb frame + LED columns
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: '#120822', roughness: 0.9 }));
  back.position.set(0, 10, -9);
  scene.add(back);
  const bulbGeo = new THREE.SphereGeometry(0.13, 12, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffd9a0' });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, 200);
  const frame = { x0: -9, x1: 7, y0: 1.5, y1: 11 };
  const pts = [];
  for (let x = frame.x0; x <= frame.x1; x += 0.6) pts.push([x, frame.y0], [x, frame.y1]);
  for (let y = frame.y0 + 0.6; y < frame.y1; y += 0.6) pts.push([frame.x0, y], [frame.x1, y]);
  const mtx = new THREE.Matrix4();
  pts.slice(0, 200).forEach(([x, y], i) => bulbs.setMatrixAt(i, mtx.makeTranslation(x, y, -8.8)));
  bulbs.count = Math.min(pts.length, 200);
  const bulbColor = new THREE.Color();
  scene.add(bulbs);
  const leds = [];
  for (let i = 0; i < 6; i++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.35, 8, 0.1), new THREE.MeshBasicMaterial({ color: i % 2 ? '#3fe0ff' : '#ff4fb8' }));
    led.position.set(-7 + i * 2.4, 6.3, -8.7);
    scene.add(led);
    leds.push(led);
  }
  // Big star on the backdrop.
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 1.1 : 2.6, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    starShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const star = new THREE.Mesh(new THREE.ShapeGeometry(starShape), new THREE.MeshBasicMaterial({ color: '#ffd23f' }));
  star.position.set(-1, 7.6, -8.75);
  scene.add(star);

  // ---------------- light beams from the truss
  const truss = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: '#2a2333', metalness: 0.8, roughness: 0.4 }));
  truss.position.set(0, 13, -3);
  scene.add(truss);
  const beams = [
    beam('#ff4fb8', new THREE.Vector3(-9, 13, -3), new THREE.Vector3(-2, 0, 0), 2.6),
    beam('#3fe0ff', new THREE.Vector3(6, 13, -3), new THREE.Vector3(-2, 0, 0), 2.6),
    beam('#fff1d6', new THREE.Vector3(-1.5, 13, -2), new THREE.Vector3(-1.5, 0, 0.5), 2.0),
  ];
  beams.forEach((b) => scene.add(b));

  // ---------------- crowd silhouettes in the pit (foreground)
  const crowd = new THREE.Group();
  const cr = rng(42);
  const crowdMat = new THREE.MeshStandardMaterial({ color: '#06030a', roughness: 1 });
  const phones = [];
  const fans = [];
  const armGeo = new THREE.BoxGeometry(0.4, 1.3, 0.4);
  armGeo.translate(0, -0.6, 0);
  for (let i = 0; i < 26; i++) {
    const g = new THREE.Group();
    const h = 0.6 + cr() * 0.4;
    const arms = [-1, 1].map((side) => {
      const a = new THREE.Mesh(armGeo, crowdMat);
      a.position.set(side * 0.95, h + 0.7, 0);
      g.add(a);
      return a;
    });
    fans.push({ g, arms, phase: cr() * Math.PI * 2, thresh: cr() });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.8), crowdMat);
    body.position.y = h;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), crowdMat);
    head.position.y = h + 1.3;
    g.add(body, head);
    if (cr() < 0.35) {  // raised arm with a phone light
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.4, 0.4), crowdMat);
      arm.position.set(0.7, h + 1.9, 0);
      arm.rotation.z = -0.2;
      const phone = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.05), new THREE.MeshBasicMaterial({ color: '#7d7a70' }));
      phone.position.set(0.85, h + 2.7, 0.2);
      g.add(arm, phone);
      phones.push({ phone, arm, thresh: 0.3 + cr() * 0.4 });
    }
    g.position.set(-14 + i * 1.15 + cr() * 0.4, -3.1, 6.8 + cr() * 1.6);
    fans[fans.length - 1].y0 = g.position.y;
    crowd.add(g);
  }
  scene.add(crowd);

  // ---------------- effects
  const starTex = starSprite();
  const N = 160;
  const pr = rng(99);
  const dirs = Array.from({ length: N }, () => {
    const a = pr() * Math.PI * 2, e = pr() * 1.2 - 0.25, sp = 3 + pr() * 6;
    return [Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 2.5, Math.sin(a) * Math.cos(e) * sp, pr()];
  });
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  const burst = new THREE.Points(burstGeo, new THREE.PointsMaterial({
    map: starTex, size: 0.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffe9b0',
  }));
  burst.frustumCulled = false;
  scene.add(burst);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 64), new THREE.MeshBasicMaterial({
    color: '#fff1c4', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  scene.add(ring);
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  scene.add(glint);

  // The glove that falls from the sky (story): a sparkly block glove with a glow.
  const gloveProp = new THREE.Group();
  const gloveMat = new THREE.MeshStandardMaterial({ color: '#f4f4ff', roughness: 0.22, metalness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.12 });
  gloveMat.emissiveMap = sparkleTexture(3000, 11);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.95), gloveMat);
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 1.0), gloveMat);
  cuff.position.y = 0.28;
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.26), gloveMat);
  thumb.position.set(0.55, 0, 0.1);
  [palm, cuff, thumb].forEach((m) => { m.castShadow = true; gloveProp.add(m); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#fff3d0' }));
  halo.scale.set(1.5, 1.5, 1);
  gloveProp.add(halo);
  gloveProp.visible = false;
  scene.add(gloveProp);
  const gloveLight = new THREE.PointLight('#fff1d0', 0, 9, 2);
  scene.add(gloveLight);

  // Confetti (story finale): deterministic falling squares.
  const NC = 260, cf = rng(77);
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC);
  const cpal = ['#ff4fb8', '#ffd23f', '#3fe0ff', '#ffffff', '#8b5cff'].map((c) => new THREE.Color(c));
  const cdata = Array.from({ length: NC }, (_, i) => {
    confetti.setColorAt(i, cpal[i % cpal.length]);
    return { x: cf() * 16 - 9, z: cf() * 8 - 3, y0: 11 + cf() * 6, v: 2.2 + cf() * 1.8, sway: cf() * 6, spin: 2 + cf() * 6 };
  });
  confetti.frustumCulled = false;
  confetti.visible = false;
  scene.add(confetti);

  // Camera flashes (paparazzi): fixed slots in the pit and at the stage sides.
  const fr = rng(321);
  const flashes = Array.from({ length: FLASH_SLOTS }, (_, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ffffff' }));
    const side = i % 4 === 3;
    sp.position.set(side ? (fr() < 0.5 ? -10 : 8) + fr() * 2 : -12 + fr() * 22, side ? 1 + fr() * 4 : 0.2 + fr() * 2.2, side ? -2 + fr() * 6 : 6.6 + fr() * 2.4);
    sp.scale.setScalar(1.4 + fr() * 0.8);
    sp.visible = false;
    scene.add(sp);
    return sp;
  });
  const flashLight = new THREE.PointLight('#ffffff', 0, 40, 1.5);
  flashLight.position.set(0, 4, 9);
  scene.add(flashLight);
  const cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), ce = new THREE.Euler(), cv = new THREE.Vector3(), cs = new THREE.Vector3(1, 1, 1);

  // ---------------- post-processing
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.4, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function setSize(w, h) {
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // ---------------- avatar
  let bones, avatar, outfitDefault, outfitStar, sequinMats = [];
  let extras = [];
  const ready = new Promise((resolve, reject) => {
    loadEmbeddedGltf('./models/star.gltf.json').then((gltf) => {
      avatar = gltf.scene;
      const sequinTex = sparkleTexture(2600, 3);
      sequinTex.repeat.set(2, 2);
      const gloveTex = sparkleTexture(3000, 5);
      avatar.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        const m = o.material;
        if (m.name === 'Sequin' || m.name === 'Glove') {
          m.emissiveMap = m.name === 'Sequin' ? sequinTex : gloveTex;
          m.emissive = new THREE.Color(m.name === 'Sequin' ? '#c9c2ff' : '#ffffff');
          m.emissiveIntensity = m.name === 'Sequin' ? 0.55 : 0.3;
          sequinMats.push(m);
        }
        if (m.name === 'EyeShine') { m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = 0.6; }
      });
      scene.add(avatar);
      bones = Object.fromEntries(BONES.map((b) => [b, avatar.getObjectByName(b)]));
      outfitDefault = avatar.getObjectByName('OutfitDefault');
      outfitStar = avatar.getObjectByName('OutfitStar');
      key.target = bones.Root;
      rimL.target = bones.Root;
      rimR.target = bones.Root;
      // Extra avatars (e.g. bandmates): skinned clones with their own materials and tint.
      extras = (choreo.extras || []).map((cfg) => {
        const o = cloneSkinned(avatar);
        o.traverse((m) => {
          if (!m.isMesh) return;
          m.material = m.material.clone();
          const tint = cfg.tint && cfg.tint[m.material.name];
          if (tint) m.material.color.set(tint);
        });
        o.getObjectByName('OutfitStar').visible = false;
        scene.add(o);
        return { o, cfg, bones: Object.fromEntries(BONES.map((b) => [b, o.getObjectByName(b)])) };
      });
      precomputeContacts(avatar);
      resolve();
    }).catch(reject);
  });

  // Floor tiles light up where the feet touch: precompute contacts over the
  // whole timeline so any frame can be rendered on its own (scrubbing, video).
  function precomputeContacts(avatar) {
    const v = new THREE.Vector3();
    const last = new Map();
    for (let f = 0; f <= Math.ceil(choreo.duration * 60); f++) {
      const t = f / 60;
      applyPose(bones, t);
      avatar.updateMatrixWorld(true);
      for (const foot of ['LeftFoot', 'RightFoot']) {
        bones[foot].getWorldPosition(v);
        if (v.y > 0.55) continue;
        const tile = tiles.find(({ m }) => Math.abs(m.position.x - v.x) <= TILE / 2 && Math.abs(m.position.z - v.z) <= TILE / 2);
        if (!tile) continue;
        const prev = last.get(tile);
        if (prev === undefined || t - prev > 0.3) tile.contacts.push(t);
        last.set(tile, t);
      }
    }
  }

  const beat = 0.5; // 120 bpm
  function renderAt(t) {
    if (!bones) return;
    applyPose(bones, t);
    cameraAt(camera, t);
    const starOn = choreo.outfit ? choreo.outfit(t) === 'star' : t >= SWAP_T;
    outfitStar.visible = starOn;
    outfitDefault.visible = !starOn;
    avatar.visible = choreo.visible ? choreo.visible(t) : true;
    avatar.updateMatrixWorld(true);
    for (const x of extras) {
      x.o.visible = x.cfg.visible(t);
      if (x.o.visible) { x.cfg.applyPose(x.bones, t); x.o.updateMatrixWorld(true); }
    }
    crowd.visible = choreo.crowd ? choreo.crowd(t) : true;
    if (choreo.rim) {
      const [cl, cr2] = choreo.rim(t);
      rimL.color.set(cl);
      rimR.color.set(cr2);
    }
    const on = new Set(choreo.flashes ? choreo.flashes(t) : []);
    flashes.forEach((sp, i) => (sp.visible = on.has(i)));
    flashLight.intensity = Math.min(3, on.size) * 45;
    const lvl = stageAt(t), hype = hypeAt(t);
    const dim = lvl * lvl; // perceptual: colours are linear, so square the level for emissive props
    rimL.intensity = rimR.intensity = 500 * lvl;
    key.intensity = 560 + 340 * lvl; // softer lone spotlight while the stage is dark
    beams.forEach((bm, i) => (bm.material.uniforms.strength.value = (i === 2 ? 0.11 : 0.11 * lvl)));

    // tiles: foot contacts + beat-synced random pulses
    const b = Math.floor(t / beat), bt = t - b * beat;
    tiles.forEach((tile, i) => {
      let k = 0.05 * lvl;
      for (const tc of tile.contacts) if (tc <= t) k = Math.max(k, 1.5 * Math.exp(-(t - tc) * 2.2));
      const r = rng(i * 131 + b * 7)();
      if (r < 0.22) k = Math.max(k, 0.7 * lvl * Math.exp(-bt * 5));
      tile.m.material.emissiveIntensity = k;
    });
    // bulbs chase, LED columns pulse, beams sway
    for (let i = 0; i < bulbs.count; i++) {
      const on = (i + Math.floor(t * 12)) % 3 === 0;
      bulbs.setColorAt(i, bulbColor.set(on ? '#fff0c8' : '#6a4a2a').multiplyScalar(dim));
    }
    bulbs.instanceColor.needsUpdate = true;
    leds.forEach((l, i) => l.material.color.setHSL(((i * 0.17 + t * 0.25) % 1), 1, (0.55 + 0.1 * Math.sin(t * 8 + i)) * dim));
    beams[0].rotation.z = Math.sin(t * 1.6) * 0.12;
    beams[1].rotation.z = Math.sin(t * 1.6 + 2) * 0.12;
    star.material.color.setHSL(0.13, 1, (0.5 + 0.12 * Math.exp(-(t % beat) * 6)) * dim);
    phones.forEach((p, i) => {
      p.phone.position.x = 0.85 + Math.sin(t * 3 + i) * 0.15;
      p.phone.visible = p.arm.visible = hype > p.thresh;
    });
    // crowd: still when bored, arms up and jumping when hyped (on the beat)
    fans.forEach((f) => {
      const on = hype > f.thresh * 0.9;
      const jump = on ? Math.abs(Math.sin(t * Math.PI * 2 + f.phase)) * 0.45 * hype : 0;
      f.g.position.y = f.y0 + jump;
      const raise = on ? Math.min(1, (hype - f.thresh * 0.9) * 3) : 0;
      f.arms.forEach((a, k) => (a.rotation.z = (k ? 1 : -1) * (0.15 + raise * (2.5 + 0.25 * Math.sin(t * 9 + f.phase + k)))));
    });
    sequinMats.forEach((m, i) => {
      m.emissiveMap.offset.set((Math.floor(t * 15) * 0.137) % 1, (Math.floor(t * 15) * 0.291 + i * 0.5) % 1);
    });

    // sparkle burst + ground ring
    const bt0 = t - FX.burst;
    const pos = burstGeo.attributes.position.array;
    const c = bones.Root.position;
    for (let i = 0; i < N; i++) {
      const [dx, dy, dz, delay] = dirs[i];
      const s = bt0 - delay * 0.08;
      if (s < 0 || s > 1.4) { pos[i * 3 + 1] = -100; continue; }
      const drag = (1 - Math.exp(-s * 3)) / 3;
      pos[i * 3] = c.x + dx * drag;
      pos[i * 3 + 1] = 3 + dy * drag - 2.2 * s * s;
      pos[i * 3 + 2] = c.z + dz * drag;
    }
    burstGeo.attributes.position.needsUpdate = true;
    burst.material.opacity = bt0 < 0 ? 0 : Math.max(0, 1 - bt0 / 1.4);
    burst.material.size = 0.4 * (1 + 0.25 * Math.sin(t * 40));
    const landT = lands.filter((x) => x <= t).pop();
    const rt = landT === undefined ? -1 : t - landT;
    ring.visible = rt > 0 && rt < 0.7;
    ring.scale.setScalar(1 + rt * 9);
    ring.material.opacity = Math.max(0, 0.9 * (1 - rt / 0.7));
    ring.position.x = c.x;

    // the falling glove prop
    const hand = new THREE.Vector3();
    bones.RightHand.getWorldPosition(hand);
    const extraHand = (i) => extras[i].bones.RightHand.getWorldPosition(new THREE.Vector3());
    const g = choreo.glove ? choreo.glove(t, hand, extraHand) : null;
    gloveProp.visible = !!g;
    gloveLight.intensity = g ? (g.light ?? 3) : 0;
    if (g) {
      gloveProp.scale.setScalar(g.scale ?? 1);
      gloveProp.position.set(...g.pos);
      gloveProp.rotation.set(0.3, g.spin, 0.2);
      gloveLight.position.set(...g.pos);
      halo.material.opacity = (0.25 + 0.15 * Math.sin(t * 12)) * (g.glow ?? 1);
      gloveMat.emissiveIntensity = 0.12 * (g.glow ?? 1);
    }

    // confetti
    const ct = FX.confetti === undefined ? -1 : t - FX.confetti;
    confetti.visible = ct > 0;
    if (ct > 0) {
      cdata.forEach((d, i) => {
        cv.set(d.x + Math.sin(ct * 2 + d.sway) * 0.6 + c.x * 0.5, d.y0 - d.v * ct, d.z);
        cq.setFromEuler(ce.set(ct * d.spin, ct * d.spin * 0.7, d.sway));
        confetti.setMatrixAt(i, cm.compose(cv, cq, cs));
      });
      confetti.instanceMatrix.needsUpdate = true;
    }

    // glint on the glove at the final pose
    const gt = t - FX.glint;
    glint.visible = gt > 0 && gt < 0.4;
    if (glint.visible) {
      bones.RightHand.getWorldPosition(glint.position);
      glint.position.z += 0.6;
      const s = Math.sin((gt / 0.4) * Math.PI) * 1.6;
      glint.scale.set(s, s, 1);
      glint.material.rotation = gt * 3;
    }
    composer.render();
  }

  return { ready, renderAt, setSize, renderer };
}
