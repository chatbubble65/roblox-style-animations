import '@fontsource/luckiest-guy/400.css';
import { createShort } from './scene.js';
import { DURATION, FX, EASE } from './choreo.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const params = new URLSearchParams(location.search);
const RENDER = params.has('render'); // used by scripts/render-short.mjs
if (RENDER) document.body.classList.add('render');

const short = createShort(stage, { pixelRatio: RENDER ? Number(params.get('dpr') || 2) : Math.min(devicePixelRatio, 2) });
const canvas = short.renderer.domElement;

function resize() {
  const { clientWidth: w, clientHeight: h } = stage;
  stage.style.setProperty('--h', h + 'px');
  short.setSize(w, h);
}
const ro = new ResizeObserver(() => { resize(); draw(); });
ro.observe(stage);

// HTML overlays that belong to the frame (captions, flash) are driven by t too.
function overlays(t) {
  const u = Math.min(1, t / 0.28);
  const s = t < 0.28 ? 0.8 + 0.2 * EASE.back(u) : 1 + 0.03 * Math.exp(-(t - FX.land) * 6) * (t > FX.land ? 1 : 0);
  $('cap').style.transform = `scale(${s.toFixed(4)})`;
  // Caption is visible from frame 0 (Shorts often use the first frame as the thumbnail).
  $('cap').style.opacity = '1';
  const [a, b] = FX.flash;
  const f = t < a || t > b ? 0 : t < 0.62 ? (t - a) / (0.62 - a) : 1 - (t - 0.62) / (b - 0.62);
  $('flash').style.opacity = (f * 0.85).toFixed(3);
}

let t = 0, playing = false, last = 0, videoMode = !RENDER;
function draw() {
  if (videoMode) return;
  short.renderAt(t);
  overlays(t);
}

// For the video renderer: render one exact frame and report when painted.
window.renderFrame = async (time) => {
  t = time;
  draw();
  await new Promise((r) => requestAnimationFrame(() => r()));
};

short.ready.then(() => {
  $('loading')?.remove();
  window.shortReady = true;
  if (RENDER) { videoMode = false; draw(); return; }
  window.setMode(true);
}).catch((e) => { $('loading').textContent = 'Could not load the scene'; console.error(e); });

if (!RENDER) {
  const video = $('video');
  const setPlay = (p) => {
    playing = p;
    $('play').textContent = p ? 'Pause' : 'Play';
    if (videoMode) p ? video.play().catch(() => {}) : video.pause();
    last = performance.now();
  };
  window.setMode = setMode;
  function setMode(v) {
    videoMode = v;
    $('mode').setAttribute('aria-pressed', String(v));
    $('mode').textContent = v ? 'Video with sound' : 'Live 3D';
    video.style.display = v ? 'block' : 'none';
    canvas.style.display = v ? 'none' : 'block';
    $('cap').style.display = $('flash').style.display = $('vig').style.display = v ? 'none' : '';
    if (v) { video.currentTime = t; if (playing) video.play().catch(() => {}); }
    else { video.pause(); t = video.currentTime % DURATION; draw(); }
  }
  $('mode').addEventListener('click', () => setMode(!videoMode));
  $('play').addEventListener('click', () => setPlay(!playing));
  $('restart').addEventListener('click', () => { t = 0; video.currentTime = 0; draw(); setPlay(true); });
  $('scrub').addEventListener('input', (e) => {
    t = +e.target.value;
    if (videoMode) video.currentTime = t;
    setPlay(false);
    draw();
  });
  video.addEventListener('error', () => setMode(false));
  function loop(now) {
    if (playing && !videoMode) {
      t = (t + (now - last) / 1000) % DURATION;
      draw();
    }
    if (videoMode) t = video.currentTime;
    last = now;
    $('scrub').value = t.toFixed(2);
    $('time').textContent = t.toFixed(2) + ' s';
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
