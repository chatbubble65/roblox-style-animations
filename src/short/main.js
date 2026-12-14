import '@fontsource/luckiest-guy/400.css';
import { createShort } from './scene.js';
import { EASE, SAMPLE } from './choreo.js';
import { MOONWALK_STORY } from './stories/moonwalk-story.js';
import { MJ_LIFE } from './stories/mj-life.js';
import { createBio } from './bio/scene.js';
import { BIOS } from './stories/bios.js';

// ?story=<id> picks the choreography; the 4-second sample is the default.
const CHOREOS = { sample: SAMPLE, 'moonwalk-story': MOONWALK_STORY, 'mj-life': MJ_LIFE, ...BIOS };

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const params = new URLSearchParams(location.search);
const RENDER = params.has('render'); // used by scripts/frames.mjs
const CHOREO = CHOREOS[params.get('story') || document.body.dataset.story] || SAMPLE;
const DURATION = CHOREO.duration;
const FX = CHOREO.fx;
const LAND0 = [].concat(FX.land)[0];
document.getElementById('scrub').max = String(DURATION);
if (RENDER) document.body.classList.add('render');
// ?nocap renders a clean plate (no caption) for Remotion to caption.
if (params.has('nocap')) document.getElementById('cap').style.visibility = 'hidden';

// The rendered video never depends on the live 3D scene: if WebGL or the model
// fails, the video player still works and only the Live 3D button is disabled.
let short = null, liveError = null;
try {
  short = (CHOREO.bio ? createBio : createShort)(stage, { choreo: CHOREO, pixelRatio: RENDER ? Number(params.get('dpr') || 2) : Math.min(devicePixelRatio, 2) });
} catch (e) {
  liveError = e;
  console.error(e);
}
const canvas = short?.renderer.domElement;

function resize() {
  const { clientWidth: w, clientHeight: h } = stage;
  stage.style.setProperty('--h', h + 'px');
  short?.setSize(w, h);
}
const ro = new ResizeObserver(() => { resize(); draw(); });
ro.observe(stage);

// HTML overlays that belong to the frame (captions, flash) are driven by t too.
function overlays(t) {
  const u = Math.min(1, t / 0.28);
  const s = t < 0.28 ? 0.8 + 0.2 * EASE.back(u) : 1 + 0.03 * Math.exp(-(t - LAND0) * 6) * (t > LAND0 ? 1 : 0);
  $('cap').style.transform = `scale(${s.toFixed(4)})`;
  // Caption is visible from frame 0 (Shorts often use the first frame as the thumbnail).
  $('cap').style.opacity = '1';
  const [a, b] = FX.flash;
  const m = FX.burst;
  const f = t < a || t > b ? 0 : t < m ? (t - a) / (m - a) : 1 - (t - m) / (b - m);
  $('flash').style.opacity = (f * 0.85).toFixed(3);
}

let t = 0, playing = false, last = 0, videoMode = !RENDER;
function draw() {
  if (videoMode || !short) return;
  short.renderAt(t);
  overlays(t);
}

// For the video renderer: render one exact frame and report when painted.
window.renderFrame = async (time) => {
  t = time;
  draw();
  await new Promise((r) => requestAnimationFrame(() => r()));
};

function liveUnavailable(e) {
  liveError = e;
  console.error(e);
  $('loading')?.remove();
  $('mode').disabled = true;
  $('mode').title = 'Live 3D could not start in this browser; the video still plays.';
  if (!RENDER) window.setMode(true);
}
(short ? short.ready : Promise.reject(liveError)).then(() => {
  $('loading')?.remove();
  window.shortReady = true;
  if (RENDER) { videoMode = false; draw(); return; }
}).catch(liveUnavailable);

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
    if (canvas) canvas.style.display = v ? 'none' : 'block';
    $('cap').style.display = $('flash').style.display = $('vig').style.display = v ? 'none' : '';
    if (v) { video.currentTime = t; if (playing) video.play().catch(() => {}); }
    else { if (!window.shortReady) { setMode(true); return; } video.pause(); t = video.currentTime % DURATION; draw(); }
  }
  $('mode').addEventListener('click', () => setMode(!videoMode));
  setMode(true);
  $('loading')?.remove();
  $('play').addEventListener('click', () => setPlay(!playing));
  $('restart').addEventListener('click', () => { t = 0; video.currentTime = 0; draw(); setPlay(true); });
  $('scrub').addEventListener('input', (e) => {
    t = +e.target.value;
    if (videoMode) video.currentTime = t;
    setPlay(false);
    draw();
  });
  video.addEventListener('error', () => { if (window.shortReady) setMode(false); });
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
