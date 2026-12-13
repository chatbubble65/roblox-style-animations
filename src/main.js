import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CLIPS } from './animations.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const $ = (id) => document.getElementById(id);

// ---- scene
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#87cefa');
scene.fog = new THREE.Fog('#87cefa', 30, 70);

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
camera.position.set(7, 5, 11);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2.6, 0);
controls.enableDamping = true;
controls.minDistance = 4;
controls.maxDistance = 30;
controls.maxPolarAngle = Math.PI * 0.49;

scene.add(new THREE.HemisphereLight('#ffffff', '#4a7a3a', 1.4));
const sun = new THREE.DirectionalLight('#ffffff', 2.2);
sun.position.set(6, 12, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 10, bottom: -4 });
scene.add(sun);

// Baseplate with a stud-grid texture drawn on a canvas.
const tex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#4caf50'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#43a047'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(60, 60);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

function resize() {
  const { clientWidth: w, clientHeight: h } = stage;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(resize);
ro.observe(stage);

// ---- UI state
let mixer, current, avatar;
const actions = {};
let speed = 1, fade = 0.3, paused = false, spin = false;

const clipsEl = $('clips');
clipsEl.innerHTML = CLIPS.map((c) => `<button data-clip="${c.name}" aria-pressed="false">${c.name}</button>`).join('');
clipsEl.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) play(b.dataset.clip);
});

function play(name) {
  if (!mixer) return;
  const next = actions[name];
  if (next === current) { next.reset(); return; }
  next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
  if (current) current.crossFadeTo(next, fade, false);
  current = next;
  for (const b of clipsEl.children) b.setAttribute('aria-pressed', String(b.dataset.clip === name));
  if (location.hash.slice(1) !== name.toLowerCase()) history.replaceState(null, '', '#' + name.toLowerCase());
}

$('speed').addEventListener('input', (e) => {
  speed = +e.target.value;
  $('speedOut').textContent = speed.toFixed(1) + '×';
});
$('fade').addEventListener('input', (e) => {
  fade = +e.target.value;
  $('fadeOut').textContent = fade.toFixed(2).replace(/0$/, '') + ' s';
});
$('play').addEventListener('click', (e) => {
  paused = !paused;
  e.target.textContent = paused ? 'Play' : 'Pause';
  e.target.setAttribute('aria-pressed', String(paused));
});
$('spin').addEventListener('click', (e) => {
  spin = !spin;
  e.target.setAttribute('aria-pressed', String(spin));
});
addEventListener('hashchange', () => {
  const c = CLIPS.find((c) => c.name.toLowerCase() === location.hash.slice(1));
  if (c) play(c.name);
});

// ---- load the Blender export
new GLTFLoader().load(
  './models/character.gltf.json',
  (gltf) => {
    avatar = gltf.scene;
    avatar.traverse((o) => {
      if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; }
    });
    scene.add(avatar);
    mixer = new THREE.AnimationMixer(avatar);
    for (const clip of CLIPS) actions[clip.name] = mixer.clipAction(clip);
    actions.Jump.setLoop(THREE.LoopRepeat);
    status.remove();
    const fromHash = CLIPS.find((c) => c.name.toLowerCase() === location.hash.slice(1));
    play(fromHash ? fromHash.name : 'Idle');
  },
  (e) => { if (e.total) status.textContent = `Loading model… ${Math.round((e.loaded / e.total) * 100)}%`; },
  (err) => { status.textContent = 'Could not load the model'; console.error(err); },
);

// ---- loop
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  if (mixer && !paused) mixer.update(dt * speed);
  if (avatar && spin) avatar.rotation.y += dt * 0.6;
  controls.update();
  renderer.render(scene, camera);
});

// For debugging and screenshots: window.app.play('Walk')
window.app = { scene, play, get avatar() { return avatar; }, get mixer() { return mixer; } };
