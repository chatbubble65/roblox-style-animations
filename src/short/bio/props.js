// Blocky props for the biography shorts, all built from boxes and cylinders.
// Scale: the avatar is about 5.3 units tall (1 unit is roughly 33 cm). The ground is y = 0.
//   PROPS[name](opts) -> THREE.Object3D
// Text props (signs, checks, headlines) draw their text on a canvas texture.
import * as THREE from 'three';

const matCache = new Map();
export function mat(color, { r = 0.75, m = 0, e = 0, op = 1 } = {}) {
  const k = `${color}|${r}|${m}|${e}|${op}`;
  if (!matCache.has(k)) {
    const mm = new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m });
    if (e) { mm.emissive = new THREE.Color(color); mm.emissiveIntensity = e; }
    if (op < 1) { mm.transparent = true; mm.opacity = op; mm.depthWrite = false; }
    matCache.set(k, mm);
  }
  return matCache.get(k);
}
const asMat = (c) => (c && c.isMaterial ? c : mat(c));

export function box(g, size, pos, color, rot) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), asMat(color));
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot.map((d) => (d * Math.PI) / 180));
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
export function cyl(g, r, h, pos, color, { seg = 20, rot, r2 } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), asMat(color));
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot.map((d) => (d * Math.PI) / 180));
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
export function ball(g, r, pos, color, seg = 16) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), asMat(color));
  m.position.set(...pos);
  m.castShadow = true;
  g.add(m);
  return m;
}

// ---------------------------------------------------------------- text on a canvas
export const FONT = '"Luckiest Guy", "Arial Black", sans-serif';
export function textTexture(lines, { w = 512, h = 256, bg = '#ffffff', fg = '#111111', font = FONT, size = 64, align = 'center', border, lineGap = 1.15, rule } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  if (border) { g.strokeStyle = border; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); }
  if (rule) rule(g, w, h);
  const ls = [].concat(lines);
  g.textAlign = align;
  g.textBaseline = 'middle';
  ls.forEach((l, i) => {
    const spec = typeof l === 'string' ? { t: l } : l;
    g.fillStyle = spec.c || fg;
    g.font = `${spec.size || size}px ${spec.font || font}`;
    const y = h / 2 + (i - (ls.length - 1) / 2) * (spec.size || size) * lineGap;
    const x = align === 'center' ? w / 2 : align === 'left' ? 30 : w - 30;
    g.fillText(spec.t, x, y);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function textPlane(g, lines, size, pos, opts = {}, rot) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshStandardMaterial({
    map: textTexture(lines, opts), roughness: 0.8, emissive: opts.glow ? '#ffffff' : '#000000',
    emissiveMap: opts.glow ? textTexture(lines, opts) : null, emissiveIntensity: opts.glow || 0, transparent: !opts.bg, side: THREE.DoubleSide,
  }));
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot.map((d) => (d * Math.PI) / 180));
  g.add(m);
  return m;
}

// ---------------------------------------------------------------- props
const G = () => new THREE.Group();
const WOOD = '#8a5a34', DARKWOOD = '#5a3820', METAL = '#9aa0a8', DARK = '#26232b';

export const PROPS = {
  // ---- furniture
  chair({ color = WOOD } = {}) {
    const g = G();
    box(g, [1.6, 0.2, 1.5], [0, 1.0, 0], color);
    box(g, [1.6, 1.8, 0.2], [0, 1.9, -0.7], color);
    for (const [x, z] of [[-0.7, -0.65], [0.7, -0.65], [-0.7, 0.65], [0.7, 0.65]]) box(g, [0.18, 1.0, 0.18], [x, 0.5, z], color);
    return g;
  },
  stool({ color = DARKWOOD } = {}) {
    const g = G();
    cyl(g, 0.7, 0.2, [0, 1.6, 0], color);
    for (const a of [0, 120, 240]) box(g, [0.15, 1.6, 0.15], [Math.cos(a * 0.0175) * 0.45, 0.8, Math.sin(a * 0.0175) * 0.45], METAL);
    return g;
  },
  table({ color = WOOD, w = 4, d = 2.4, h = 2.3, cloth } = {}) {
    const g = G();
    box(g, [w, 0.2, d], [0, h, 0], cloth || color);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, [0.2, h, 0.2], [sx * (w / 2 - 0.25), h / 2, sz * (d / 2 - 0.25)], color);
    return g;
  },
  desk({ color = DARKWOOD } = {}) {
    return PROPS.table({ color, w: 5, d: 2.4 });
  },
  bed({ color = '#c94a4a', frame = DARKWOOD, w = 3.2, l = 6.4, hospital } = {}) {
    const g = G();
    box(g, [w, 0.9, l], [0, 0.85, 0], frame);
    box(g, [w - 0.1, 0.4, l - 0.1], [0, 1.45, 0], hospital ? '#e9eef2' : '#f1ece0');
    box(g, [w, 0.15, l * 0.62], [0, 1.72, l * 0.17], color);
    box(g, [w * 0.7, 0.35, 1.0], [0, 1.8, -l / 2 + 0.7], '#ffffff');
    box(g, [w, 2.4, 0.25], [0, 1.2, -l / 2], frame);
    if (hospital) for (const sx of [-1, 1]) box(g, [0.1, 0.5, l * 0.5], [sx * (w / 2 + 0.05), 2.1, 0], METAL);
    return g;
  },
  bunk() {
    const g = G();
    for (const y of [0.9, 3.4]) { box(g, [3, 0.3, 6.4], [0, y, 0], '#6d7278'); box(g, [2.9, 0.3, 6.2], [0, y + 0.3, 0], '#8a8f7a'); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, [0.18, 4.6, 0.18], [sx * 1.4, 2.3, sz * 3.1], '#4a4e54');
    return g;
  },
  couch({ color = '#5b6b8c' } = {}) {
    const g = G();
    box(g, [6, 1.1, 2.2], [0, 0.55, 0], color);
    box(g, [6, 2.0, 0.6], [0, 1.6, -0.85], color);
    for (const sx of [-1, 1]) box(g, [0.6, 1.6, 2.2], [sx * 3, 1.0, 0], color);
    return g;
  },
  stove() {
    const g = G();
    box(g, [3, 2.6, 2.2], [0, 1.3, 0], '#e8e4da');
    box(g, [2.4, 1.2, 0.05], [0, 1.1, 1.11], '#2b2b2b');
    for (const x of [-0.7, 0.7]) cyl(g, 0.5, 0.06, [x, 2.63, 0.2], '#222');
    const pot = G();
    cyl(pot, 0.55, 0.8, [0, 0.4, 0], '#8c9096', { r2: 0.6 });
    pot.position.set(-0.7, 2.65, 0.2);
    g.add(pot);
    return g;
  },
  fryer() {
    const g = G();
    box(g, [2.6, 2.4, 2], [0, 1.2, 0], METAL);
    box(g, [2.2, 0.1, 1.6], [0, 2.42, 0], mat('#d4a02a', { e: 0.3 }));
    return g;
  },
  piano({ color = '#111114', grand = true } = {}) {
    const g = G();
    if (grand) {
      box(g, [5, 1.2, 4.2], [0, 2.6, -1.4], color);
      box(g, [5, 0.1, 4.2], [0, 3.6, -1.6], color, [-25, 0, 0]);
      for (const [x, z] of [[-2.2, 0.4], [2.2, 0.4], [0, -3.2]]) box(g, [0.35, 2.0, 0.35], [x, 1.0, z], color);
    } else {
      box(g, [5, 4, 1.4], [0, 2, -1.2], color);
    }
    box(g, [4.6, 0.12, 0.9], [0, 2.45, 0.9], '#f6f3ea');
    for (let i = 0; i < 18; i++) box(g, [0.12, 0.08, 0.5], [-2.1 + i * 0.25 + (i % 7 === 2 || i % 7 === 6 ? 99 : 0), 2.54, 0.7], '#111');
    const st = PROPS.stool();
    st.position.set(0, -0.5, 2.6);
    g.add(st);
    return g;
  },
  chalkboard({ text = [''], w = 8, h = 4 } = {}) {
    const g = G();
    box(g, [w + 0.4, h + 0.4, 0.2], [0, 0, -0.05], DARKWOOD);
    textPlane(g, text, [w, h], [0, 0, 0.06], { w: 1024, h: 512, bg: '#24402f', fg: '#f2f2ea', size: 90 });
    return g;
  },
  schooldesk() {
    const g = G();
    box(g, [2.2, 0.15, 1.6], [0, 2.0, 0.6], WOOD);
    box(g, [0.15, 2, 0.15], [0, 1.0, 0.6], METAL);
    const ch = PROPS.chair({ color: '#7b8a9a' }); ch.position.set(0, 0, -0.4); g.add(ch);
    return g;
  },
  locker() {
    const g = G();
    box(g, [1.6, 6, 1.4], [0, 3, 0], '#4f6f8f', { m: 0.3 });
    for (let i = 0; i < 4; i++) box(g, [1, 0.08, 0.05], [0, 5 - i * 0.25, 0.72], '#2d4155');
    return g;
  },
  door({ color = DARKWOOD } = {}) {
    const g = G();
    box(g, [3, 7, 0.3], [0, 3.5, 0], color);
    ball(g, 0.15, [1.1, 3.4, 0.25], '#d8b048');
    return g;
  },
  window({ w = 4, h = 4, night = false, sky = '#9fd6ff' } = {}) {
    const g = G();
    box(g, [w, h, 0.1], [0, 0, 0], night ? '#16243f' : sky, null).material = mat(night ? '#1b2a4a' : sky, { e: night ? 0.2 : 0.6 });
    box(g, [w + 0.4, 0.3, 0.3], [0, h / 2, 0.1], '#f0ece4');
    box(g, [w + 0.4, 0.3, 0.3], [0, -h / 2, 0.1], '#f0ece4');
    box(g, [0.3, h, 0.3], [-w / 2, 0, 0.1], '#f0ece4');
    box(g, [0.3, h, 0.3], [w / 2, 0, 0.1], '#f0ece4');
    box(g, [0.2, h, 0.2], [0, 0, 0.1], '#f0ece4');
    box(g, [w, 0.2, 0.2], [0, 0, 0.1], '#f0ece4');
    return g;
  },
  lamp({ on = true } = {}) {
    const g = G();
    cyl(g, 0.5, 0.15, [0, 0.08, 0], DARK);
    cyl(g, 0.08, 4, [0, 2, 0], DARK);
    cyl(g, 0.5, 1.0, [0, 4.2, 0], on ? mat('#fff1c8', { e: 0.9 }) : '#cbbf9f', { r2: 0.3 });
    return g;
  },
  frame({ color = '#c09040', pic = '#6fa8d8' } = {}) {
    const g = G();
    box(g, [2.4, 1.8, 0.12], [0, 0, 0], color);
    box(g, [2.0, 1.4, 0.05], [0, 0, 0.06], pic);
    return g;
  },
  bars({ w = 12, h = 9, gap = 0.9 } = {}) {
    const g = G();
    for (let x = -w / 2; x <= w / 2 + 0.01; x += gap) cyl(g, 0.09, h, [x, h / 2, 0], '#5d6168', { seg: 8, m: 0.6 });
    box(g, [w + 0.4, 0.3, 0.3], [0, h, 0], '#4d5157');
    box(g, [w + 0.4, 0.25, 0.25], [0, h * 0.45, 0], '#4d5157');
    return g;
  },
  toilet() {
    const g = G();
    box(g, [1.2, 1.2, 1.6], [0, 0.6, 0], '#d9dde0');
    box(g, [1.3, 1.6, 0.5], [0, 1.6, -0.75], '#d9dde0');
    return g;
  },
  // ---- vehicles
  car({ color = '#c0392b', roof = true, old = false, van = false, w = 5.2, l = van ? 12 : 11, label } = {}) {
    const g = G();
    const h = van ? 5.2 : 2.2;
    box(g, [w, h, l], [0, 1 + h / 2, 0], color);
    if (!van && roof) {
      box(g, [w - 0.3, 1.9, l * 0.5], [0, 3.1 + 0.95, -0.6], color);
      box(g, [w - 0.2, 1.4, 0.1], [0, 4.0, -0.6 + l * 0.25 + 0.02], mat('#a9d4f5', { e: 0.15, r: 0.1 }));
    }
    if (van) {
      box(g, [w - 0.4, 1.8, 0.1], [0, 4.2, l / 2 + 0.02], mat('#a9d4f5', { e: 0.15, r: 0.1 }));
      for (const sx of [-1, 1]) box(g, [0.1, 1.5, 3], [sx * (w / 2 + 0.02), 4.2, l / 2 - 2.2], mat('#a9d4f5', { e: 0.1, r: 0.1 }));
      if (label) for (const sx of [-1, 1]) textPlane(g, label, [6, 1.6], [sx * (w / 2 + 0.03), 3.3, -1.5], { bg: null, fg: '#c0392b', size: 110, w: 768, h: 192 }, [0, sx * 90, 0]);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 1.05, 0.7, [sx * (w / 2 - 0.2), 1.05, sz * (l / 2 - 2.0)], '#151515', { rot: [0, 0, 90] });
    for (const sx of [-1, 1]) ball(g, 0.35, [sx * (w / 2 - 0.8), 2.1, l / 2], mat('#fff4cc', { e: 1.2 }));
    box(g, [w + 0.2, 0.5, 0.4], [0, 1.2, l / 2 + 0.1], old ? '#c9c9c9' : '#333');
    return g;
  },
  bus({ color = '#e0b030' } = {}) {
    const g = PROPS.car({ color, van: true, l: 20, w: 5.6 });
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) box(g, [0.1, 1.5, 2.6], [sx * 2.83, 4.3, -7 + i * 3.4], mat('#a9d4f5', { e: 0.15, r: 0.1 }));
    return g;
  },
  wheel() { // steering wheel
    const g = G();
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.1, 8, 24), mat('#1d1d1d'));
    g.add(t);
    box(g, [1.3, 0.12, 0.12], [0, 0, 0], '#1d1d1d');
    return g;
  },
  // ---- nature
  tree({ h = 7, leaves = '#3e8a3a', trunk = '#6b4626', s = 1 } = {}) {
    const g = G();
    box(g, [0.9 * s, h, 0.9 * s], [0, h / 2, 0], trunk);
    box(g, [4.4 * s, 3.4 * s, 4.4 * s], [0, h + 0.8 * s, 0], leaves);
    box(g, [3.0 * s, 2.0 * s, 3.0 * s], [0.3, h + 3 * s, 0.2], leaves);
    return g;
  },
  palm({ h = 11 } = {}) {
    const g = G();
    for (let i = 0; i < 8; i++) box(g, [0.8, h / 8 + 0.1, 0.8], [Math.sin(i * 0.25) * 0.8, (i + 0.5) * (h / 8), 0], '#8a6a44', [0, 0, -i * 2]);
    for (let k = 0; k < 6; k++) {
      const f = box(g, [0.9, 0.15, 5], [0, 0, 0], '#3c9a42');
      f.position.set(Math.sin(2) * 0.8 + Math.cos(k * 1.05) * 2.2, h + 0.1, Math.sin(k * 1.05) * 2.2);
      f.rotation.set(0.35, -k * 1.05 + Math.PI / 2, 0, 'YXZ');
    }
    return g;
  },
  bush({ color = '#4b8f3f' } = {}) {
    const g = G();
    box(g, [2.4, 1.6, 2.0], [0, 0.8, 0], color);
    box(g, [1.6, 1.2, 1.6], [0.8, 1.4, 0.2], color);
    return g;
  },
  rock({ s = 1 } = {}) {
    const g = G();
    box(g, [2 * s, 1.2 * s, 1.6 * s], [0, 0.6 * s, 0], '#7d7f83', [0, 20, 8]);
    return g;
  },
  fence({ len = 20, color = '#e8e2d2' } = {}) {
    const g = G();
    for (let x = -len / 2; x <= len / 2; x += 1.2) box(g, [0.25, 2.2, 0.2], [x, 1.1, 0], color);
    for (const y of [0.7, 1.7]) box(g, [len, 0.25, 0.12], [0, y, 0.12], color);
    return g;
  },
  cotton({ rows = 5, cols = 12 } = {}) {
    const g = G();
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const x = -cols + j * 2 + (i % 2), z = -i * 2.6;
      box(g, [0.25, 1.8, 0.25], [x, 0.9, z], '#5b6b2f');
      ball(g, 0.38, [x, 1.95, z], '#f7f5ee', 8);
      ball(g, 0.3, [x + 0.35, 1.5, z], '#f7f5ee', 8);
    }
    return g;
  },
  barn() {
    const g = G();
    box(g, [10, 7, 8], [0, 3.5, 0], '#a33b2b');
    const roof = box(g, [7.2, 0.4, 8.4], [-2.4, 8.3, 0], '#4a3a34', [0, 0, 40]);
    box(g, [7.2, 0.4, 8.4], [2.4, 8.3, 0], '#4a3a34', [0, 0, -40]);
    roof.castShadow = true;
    box(g, [3.4, 5, 0.1], [0, 2.5, 4.02], '#7a2a20');
    box(g, [3.4, 0.25, 0.12], [0, 2.5, 4.08], '#f0e8dc', [0, 0, 55]);
    return g;
  },
  animal({ kind = 'cow' } = {}) {
    const g = G();
    const c = kind === 'pig' ? '#f0a8b0' : kind === 'horse' ? '#7a4a2a' : '#f4f2ee';
    box(g, [1.6, 1.4, 3], [0, 2, 0], c);
    box(g, [1.1, 1.1, 1.2], [0, 2.6, 1.9], c);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, [0.4, 1.3, 0.4], [sx * 0.55, 0.65, sz * 1.1], c);
    if (kind === 'cow') { box(g, [0.9, 0.7, 0.9], [0.2, 2.3, -0.3], '#222'); box(g, [0.7, 0.5, 0.1], [0, 2.4, 2.52], '#f0a8b0'); }
    if (kind === 'pig') box(g, [0.6, 0.45, 0.2], [0, 2.45, 2.55], '#e48c98');
    return g;
  },
  dog({ color = '#b07a3a' } = {}) {
    const g = G();
    box(g, [0.9, 0.9, 2.0], [0, 1.1, 0], color);
    box(g, [0.9, 0.85, 0.9], [0, 1.75, 1.1], color);
    box(g, [0.55, 0.45, 0.5], [0, 1.55, 1.7], color);
    ball(g, 0.12, [0, 1.65, 1.97], '#111', 8);
    for (const sx of [-1, 1]) { box(g, [0.22, 0.5, 0.3], [sx * 0.35, 2.25, 0.9], '#6a4420', [0, 0, sx * 20]); ball(g, 0.08, [sx * 0.2, 1.95, 1.56], '#111', 8); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, [0.3, 0.7, 0.3], [sx * 0.3, 0.35, sz * 0.75], color);
    box(g, [0.18, 0.18, 0.8], [0, 1.5, -1.2], color, [-35, 0, 0]);
    return g;
  },
  mouse() {
    const g = G();
    box(g, [0.5, 0.4, 0.8], [0, 0.2, 0], '#9a9aa2');
    box(g, [0.35, 0.3, 0.35], [0, 0.3, 0.5], '#9a9aa2');
    for (const sx of [-1, 1]) box(g, [0.2, 0.22, 0.05], [sx * 0.18, 0.55, 0.45], '#e8a0a8');
    box(g, [0.06, 0.06, 0.9], [0, 0.12, -0.8], '#e8a0a8');
    return g;
  },
  shark({ s = 1 } = {}) {
    const g = G();
    box(g, [1.6 * s, 1.5 * s, 7 * s], [0, 0, 0], '#6e7f8e');
    box(g, [1.2 * s, 0.6 * s, 6 * s], [0, -0.7 * s, 0], '#e8ecef');
    box(g, [0.25 * s, 2.0 * s, 1.6 * s], [0, 1.6 * s, -0.4 * s], '#6e7f8e', [-25, 0, 0]);
    box(g, [0.25 * s, 2.2 * s, 1.2 * s], [0, 0.3 * s, -4 * s], '#6e7f8e', [30, 0, 0]);
    for (const sx of [-1, 1]) box(g, [2 * s, 0.2 * s, 1 * s], [sx * 1.4 * s, -0.4 * s, 1 * s], '#6e7f8e', [0, sx * 20, sx * -15]);
    for (const sx of [-1, 1]) ball(g, 0.16 * s, [sx * 0.75 * s, 0.25 * s, 2.7 * s], '#111', 8);
    for (let i = 0; i < 6; i++) box(g, [0.12 * s, 0.25 * s, 0.12 * s], [-0.55 * s + i * 0.22 * s, -0.42 * s, 3.4 * s], '#fff');
    return g;
  },
  fin() {
    const g = G();
    box(g, [0.25, 2.0, 1.8], [0, 0.6, 0], '#5e6f7e', [-25, 0, 0]);
    return g;
  },
  surfboard({ color = '#ffffff', stripe = '#e74c3c' } = {}) {
    const g = G();
    box(g, [1.7, 0.22, 7], [0, 0, 0], color);
    box(g, [1.2, 0.24, 1.2], [0, 0, 3.4], color, [0, 45, 0]);
    box(g, [0.3, 0.25, 6.4], [0, 0.01, 0], stripe);
    return g;
  },
  headstone({ text = 'R.I.P.' } = {}) {
    const g = G();
    box(g, [2.6, 3.2, 0.6], [0, 1.6, 0], '#8e9399');
    box(g, [3.0, 0.4, 1.4], [0, 0.2, 0.3], '#7a7f85');
    textPlane(g, [text], [2.2, 1.1], [0, 2.2, 0.31], { bg: null, fg: '#3a3d42', size: 90 });
    for (let i = 0; i < 5; i++) ball(g, 0.18, [-0.6 + i * 0.3, 0.5, 0.9], ['#e74c3c', '#f1c40f', '#ffffff', '#e84393', '#e74c3c'][i], 8);
    return g;
  },
  // ---- city
  building({ w = 8, h = 16, d = 6, color = '#8a6f5c', lit = 0.25, seed = 1, sign } = {}) {
    const g = G();
    box(g, [w, h, d], [0, h / 2, 0], color);
    let s = seed;
    const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let y = 2.5; y < h - 1; y += 2.6) for (let x = -w / 2 + 1.2; x <= w / 2 - 1.2; x += 2) {
      const on = r() < lit;
      box(g, [1.1, 1.5, 0.1], [x, y, d / 2 + 0.02], on ? mat('#ffd98a', { e: 0.9 }) : '#2c3440');
    }
    if (sign) textPlane(g, sign.text, [w * 0.8, 1.6], [0, sign.y ?? 1.6, d / 2 + 0.08], { bg: sign.bg || '#c0392b', fg: sign.fg || '#fff', size: 100, w: 1024, h: 200, glow: sign.glow });
    return g;
  },
  streetlamp({ on = true } = {}) {
    const g = G();
    cyl(g, 0.15, 8, [0, 4, 0], '#3a3d44');
    box(g, [1.6, 0.2, 0.3], [0.7, 8, 0], '#3a3d44');
    box(g, [0.8, 0.3, 0.6], [1.3, 7.8, 0], on ? mat('#fff0c0', { e: 1.5 }) : '#ddd');
    return g;
  },
  hydrant() {
    const g = G();
    cyl(g, 0.4, 1.4, [0, 0.7, 0], '#d63a2a');
    ball(g, 0.42, [0, 1.45, 0], '#d63a2a');
    return g;
  },
  sign({ text = ['SIGN'], w = 6, h = 2, pole = 5, bg = '#fff', fg = '#111', glow = 0, size = 110 } = {}) {
    const g = G();
    if (pole) for (const sx of [-1, 1]) box(g, [0.2, pole, 0.2], [sx * w * 0.35, pole / 2, -0.1], '#444');
    box(g, [w + 0.3, h + 0.3, 0.15], [0, pole + h / 2, -0.12], '#333');
    textPlane(g, text, [w, h], [0, pole + h / 2, 0], { bg, fg, size, w: 1024, h: Math.round((1024 * h) / w), glow });
    return g;
  },
  pump() {
    const g = G();
    box(g, [1.4, 3.6, 1.0], [0, 1.8, 0], '#d33a2a');
    cyl(g, 0.55, 1.0, [0, 4.1, 0], mat('#fff8e0', { e: 0.6 }));
    box(g, [1.0, 0.8, 0.05], [0, 2.6, 0.52], '#f5f0e0');
    return g;
  },
  // ---- stage / show business
  mic({ stand = true } = {}) {
    const g = G();
    if (stand) { cyl(g, 0.6, 0.1, [0, 0.05, 0], DARK); cyl(g, 0.06, 4.2, [0, 2.1, 0], '#666'); }
    ball(g, 0.2, [0, stand ? 4.4 : 0.35, 0], '#333', 12);
    cyl(g, 0.08, 0.5, [0, stand ? 4.1 : 0, 0], '#222');
    return g;
  },
  handmic() {
    const g = G();
    cyl(g, 0.09, 0.6, [0, 0, 0], '#222');
    ball(g, 0.17, [0, 0.38, 0], '#555', 10);
    return g;
  },
  curtain({ w = 26, h = 16, color = '#8e1b2b' } = {}) {
    const g = G();
    for (let x = -w / 2; x < w / 2; x += 1.0) box(g, [1.0, h, 0.4], [x + 0.5, h / 2, (Math.round(x) % 2) * 0.25], color);
    box(g, [w, 1.6, 0.6], [0, h - 0.6, 0.4], color);
    return g;
  },
  spotlight({ color = '#ffffff' } = {}) {
    const g = G();
    box(g, [0.6, 1.6, 0.6], [0, 0.8, 0], '#333');
    cyl(g, 0.6, 1.4, [0, 2.0, 0], '#2a2a2a', { rot: [70, 0, 0] });
    cyl(g, 0.5, 0.05, [0, 2.25, 0.62], mat(color, { e: 2 }), { rot: [70, 0, 0] });
    return g;
  },
  camera() {
    const g = G();
    for (const a of [0, 120, 240]) box(g, [0.15, 4, 0.15], [Math.cos(a * 0.0175) * 0.6, 2, Math.sin(a * 0.0175) * 0.6], '#333', [Math.sin(a * 0.0175) * 12, 0, -Math.cos(a * 0.0175) * 12]);
    box(g, [1.4, 1.4, 2.4], [0, 4.4, 0], '#222');
    cyl(g, 0.45, 1.2, [0, 4.4, 1.6], '#111', { rot: [90, 0, 0] });
    for (const z of [-0.5, 0.6]) cyl(g, 0.7, 0.2, [0, 5.6, z], '#333', { rot: [0, 0, 90] });
    return g;
  },
  lightstand() {
    const g = G();
    cyl(g, 0.12, 7, [0, 3.5, 0], '#333');
    box(g, [2, 2, 0.8], [0, 7.4, 0], '#222');
    box(g, [1.8, 1.8, 0.1], [0, 7.4, 0.45], mat('#fff8e8', { e: 1.2 }));
    return g;
  },
  clapper({ text = 'TAKE 1' } = {}) {
    const g = G();
    box(g, [1.6, 1.2, 0.1], [0, 0, 0], '#111');
    box(g, [1.6, 0.3, 0.12], [0, 0.75, 0], '#eee', [0, 0, 12]);
    textPlane(g, [text], [1.4, 0.7], [0, -0.1, 0.06], { bg: null, fg: '#fff', size: 80 });
    return g;
  },
  dirchair() {
    const g = G();
    box(g, [1.8, 0.15, 1.4], [0, 1.6, 0], '#222');
    box(g, [1.8, 1.0, 0.1], [0, 2.8, -0.7], '#222');
    for (const sx of [-1, 1]) { box(g, [0.12, 2.2, 0.12], [sx * 0.85, 1.1, 0.5], WOOD, [30, 0, 0]); box(g, [0.12, 2.2, 0.12], [sx * 0.85, 1.1, -0.5], WOOD, [-30, 0, 0]); }
    return g;
  },
  podium() {
    const g = G();
    box(g, [2.4, 3.4, 1.6], [0, 1.7, 0], '#3a2a5a');
    box(g, [2.8, 0.2, 2.0], [0, 3.45, 0], '#d4a937');
    const mc = PROPS.mic({ stand: false }); mc.position.set(0, 3.6, 0.4); g.add(mc);
    return g;
  },
  trophy({ s = 1 } = {}) { // a generic golden award (a star on a column)
    const g = G();
    const gold = mat('#e8b923', { m: 0.85, r: 0.25, e: 0.15 });
    box(g, [0.9 * s, 0.5 * s, 0.9 * s], [0, 0.25 * s, 0], '#222');
    cyl(g, 0.2 * s, 1.3 * s, [0, 1.15 * s, 0], gold);
    const star = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = (i % 2 ? 0.28 : 0.65) * s, a = (i / 10) * Math.PI * 2 + Math.PI / 2; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.25 * s, bevelEnabled: false }), gold);
    sm.position.set(0, 2.3 * s, -0.12 * s);
    g.add(sm);
    return g;
  },
  medal({ color = '#e8b923' } = {}) {
    const g = G();
    box(g, [0.18, 0.9, 0.05], [-0.15, 0.45, 0], '#2a5bd7', [0, 0, -15]);
    box(g, [0.18, 0.9, 0.05], [0.15, 0.45, 0], '#e04040', [0, 0, 15]);
    cyl(g, 0.3, 0.08, [0, -0.1, 0.03], mat(color, { m: 0.8, r: 0.25, e: 0.2 }), { rot: [90, 0, 0] });
    return g;
  },
  belt() { // championship belt
    const g = G();
    box(g, [2.4, 0.5, 0.15], [0, 0, 0], '#111');
    box(g, [1.1, 0.9, 0.2], [0, 0, 0.05], mat('#e8b923', { m: 0.85, r: 0.25, e: 0.15 }));
    ball(g, 0.2, [0, 0, 0.18], '#c0392b', 10);
    return g;
  },
  bag() { // heavy bag
    const g = G();
    cyl(g, 0.05, 3, [0, 10.5, 0], '#555', { seg: 6 });
    cyl(g, 0.9, 4.2, [0, 7, 0], '#7a1f1f');
    return g;
  },
  ring({ size = 16, canvas = '#e8e4dc', ropes = ['#d63031', '#ffffff', '#2d5bd6'] } = {}) {
    const g = G();
    const h = 1.6;
    box(g, [size + 1, h, size + 1], [0, h / 2, 0], '#1d1d24');
    box(g, [size, 0.1, size], [0, h + 0.05, 0], canvas);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.25, 5, [sx * size / 2, h + 2.5, sz * size / 2], '#c9c9c9', { m: 0.6 });
    ropes.forEach((c, i) => {
      const y = h + 1.4 + i * 1.1;
      for (const sz of [-1, 1]) cyl(g, 0.08, size, [0, y, sz * size / 2], c, { rot: [0, 0, 90], seg: 6 });
      for (const sx of [-1, 1]) cyl(g, 0.08, size, [sx * size / 2, y, 0], c, { rot: [90, 0, 0], seg: 6 });
    });
    return g;
  },
  // ---- hand-held and small things
  check({ text = ['$10,000,000'], to = '', w = 3.2, h = 1.5 } = {}) {
    const g = G();
    textPlane(g, [{ t: to, size: 34, c: '#3a5a3a' }, { t: text[0], size: 74, c: '#1d3b1d' }, { t: text[1] || 'for acting services rendered', size: 30, c: '#3a5a3a', font: 'Georgia, serif' }], [w, h], [0, 0, 0], {
      w: 768, h: 360, bg: '#cfe8c8', border: '#7aa070', lineGap: 1.4,
    });
    return g;
  },
  bill({ text = '$1' } = {}) {
    const g = G();
    textPlane(g, [text], [1.5, 0.7], [0, 0, 0], { w: 300, h: 140, bg: '#86c27a', fg: '#1d4a1d', border: '#2e6b2e', size: 70 });
    return g;
  },
  coins() {
    const g = G();
    for (let i = 0; i < 3; i++) cyl(g, 0.18, 0.05, [i * 0.25 - 0.25, 0, 0], mat('#c8c8c0', { m: 0.8, r: 0.3 }), { rot: [70, 0, 0] });
    return g;
  },
  paper({ head = 'EXTRA!', sub = '', w = 3, h = 4 } = {}) {
    const g = G();
    textPlane(g, [{ t: 'THE DAILY NEWS', size: 42, font: 'Georgia, serif' }, { t: head, size: 96 }, { t: sub, size: 46 }], [w, h], [0, 0, 0], {
      w: 600, h: 800, bg: '#efe9dc', fg: '#1a1a1a', lineGap: 1.6,
      rule: (c, W, H) => { c.fillStyle = '#bbb'; for (let y = 560; y < H - 30; y += 28) c.fillRect(30, y, W - 60, 10); },
    });
    return g;
  },
  book({ color = '#2d4a8a' } = {}) {
    const g = G();
    box(g, [1.0, 0.25, 1.4], [0, 0, 0], color);
    box(g, [0.95, 0.27, 1.3], [0.04, 0, 0], '#f3efe2');
    return g;
  },
  sketch({ text = '' } = {}) { // a sketch page (no characters drawn: pencil lines)
    const g = G();
    textPlane(g, [text], [2.2, 1.6], [0, 0, 0], {
      w: 440, h: 320, bg: '#f7f3e8', fg: '#555', size: 46,
      rule: (c) => { c.strokeStyle = '#777'; c.lineWidth = 4; c.beginPath(); c.ellipse(130, 160, 70, 60, 0, 0, 6.3); c.moveTo(240, 220); c.bezierCurveTo(280, 120, 350, 260, 400, 120); c.stroke(); },
    });
    return g;
  },
  suitcase({ color = '#7a4a2a' } = {}) {
    const g = G();
    box(g, [1.6, 1.2, 0.5], [0, -0.6, 0], color);
    box(g, [0.5, 0.15, 0.12], [0, 0.07, 0], '#2a1a10');
    return g;
  },
  bucket() {
    const g = G();
    cyl(g, 0.5, 0.9, [0, -0.45, 0], '#cc2b2b', { r2: 0.62 });
    box(g, [0.9, 0.18, 0.4], [0, 0.05, 0], '#f4f0e6');
    return g;
  },
  drumstick() {
    const g = G();
    ball(g, 0.35, [0, -0.25, 0], '#c97a2a', 10);
    cyl(g, 0.08, 0.45, [0, 0.12, 0], '#f2e6cc');
    return g;
  },
  mop() {
    const g = G();
    cyl(g, 0.08, 5, [0, 0, 0], '#c9a26a');
    box(g, [0.9, 0.5, 0.6], [0, -2.6, 0], '#ddd8c8');
    return g;
  },
  cane() {
    const g = G();
    cyl(g, 0.07, 3.2, [0, -1.6, 0], '#2a1c12');
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.07, 6, 12, Math.PI), mat('#2a1c12'));
    hook.position.set(0.25, 0, 0);
    g.add(hook);
    return g;
  },
  pencil() {
    const g = G();
    cyl(g, 0.06, 0.9, [0, 0, 0], '#f1c40f', { seg: 6 });
    return g;
  },
  ticket({ text = 'SEATTLE' } = {}) {
    const g = G();
    textPlane(g, ['BUS TICKET', text], [1.6, 0.8], [0, 0, 0], { w: 400, h: 200, bg: '#f5e6a8', fg: '#333', size: 48 });
    return g;
  },
  bulb() { // idea light bulb
    const g = G();
    ball(g, 0.6, [0, 0.3, 0], mat('#fff3a0', { e: 2.5 }));
    cyl(g, 0.3, 0.4, [0, -0.45, 0], '#999');
    return g;
  },
  bottle() {
    const g = G();
    cyl(g, 0.22, 0.9, [0, 0, 0], mat('#3c7a3c', { r: 0.2, op: 0.85 }));
    cyl(g, 0.08, 0.35, [0, 0.6, 0], mat('#3c7a3c', { r: 0.2, op: 0.85 }));
    return g;
  },
  pole({ h = 20, lights = true } = {}) {
    const g = G();
    cyl(g, 0.25, h, [0, h / 2, 0], '#bbb', { m: 0.7, r: 0.3 });
    if (lights) for (let y = 1; y < h; y += 0.7) ball(g, 0.13, [Math.sin(y * 3) * 0.3, y, Math.cos(y * 3) * 0.3], mat(['#ff4f4f', '#ffd23f', '#4fff9f', '#4fb8ff'][Math.round(y * 1.43) % 4], { e: 2 }), 6);
    return g;
  },
  clocktower({ h = 22 } = {}) {
    const g = G();
    box(g, [9, h, 9], [0, h / 2, 0], '#b8a68a');
    box(g, [10, 1, 10], [0, h, 0], '#9a8a70');
    cyl(g, 3.2, 0.3, [0, h - 4.5, 4.55], '#f5f0e0', { rot: [90, 0, 0], seg: 32 });
    box(g, [0.25, 2.4, 0.1], [0, h - 3.5, 4.75], '#222');
    box(g, [0.25, 1.8, 0.1], [0.6, h - 4.5, 4.75], '#222', [0, 0, -70]);
    for (let y = 3; y < h - 9; y += 4) box(g, [2, 2.6, 0.1], [0, y, 4.52], '#45403a');
    return g;
  },
  castle() { // a generic fairy-tale castle
    const g = G();
    const wall = '#f1e6f6', roof = '#5a7bd8';
    box(g, [16, 8, 6], [0, 4, 0], wall);
    for (const [x, h] of [[-8, 13], [8, 13], [-3.5, 16], [3.5, 16], [0, 20]]) {
      cyl(g, 1.6, h, [x, h / 2, 0], wall);
      cyl(g, 0.01, 4.5, [x, h + 2.2, 0], roof, { r2: 2.0 });
      cyl(g, 0.05, 1.5, [x, h + 5.1, 0], '#888');
      box(g, [0.8, 0.5, 0.05], [x + 0.4, h + 5.5, 0], '#e74c3c');
    }
    box(g, [3, 5, 0.2], [0, 2.5, 3.05], '#4a3a6a');
    return g;
  },
  balloon({ color = '#e74c3c' } = {}) {
    const g = G();
    ball(g, 0.7, [0, 0, 0], mat(color, { r: 0.3 }));
    cyl(g, 0.02, 3, [0, -2.2, 0], '#eee', { seg: 4 });
    return g;
  },
  gavel() {
    const g = G();
    cyl(g, 0.25, 0.9, [0, 0, 0], DARKWOOD, { rot: [0, 0, 90] });
    cyl(g, 0.07, 1.4, [0, -0.7, 0], DARKWOOD);
    return g;
  },
  bench() { // judge's bench
    const g = G();
    box(g, [8, 4.5, 2.5], [0, 2.25, 0], DARKWOOD);
    box(g, [8.4, 0.3, 2.9], [0, 4.6, 0], WOOD);
    return g;
  },
  rail({ len = 12 } = {}) {
    const g = G();
    box(g, [len, 0.25, 0.25], [0, 2.6, 0], WOOD);
    for (let x = -len / 2; x <= len / 2; x += 1) box(g, [0.15, 2.6, 0.15], [x, 1.3, 0], WOOD);
    return g;
  },
  hurdle() {
    const g = G();
    box(g, [4, 0.6, 0.1], [0, 3, 0], '#f5f5f5');
    for (const sx of [-1, 1]) box(g, [0.12, 3, 0.12], [sx * 1.9, 1.5, 0], '#666');
    return g;
  },
  tape() {
    const g = G();
    for (const sx of [-1, 1]) box(g, [0.15, 4, 0.15], [sx * 6, 2, 0], '#ddd');
    box(g, [12, 0.15, 0.05], [0, 3.3, 0], '#f5f5f5');
    return g;
  },
  pew({ len = 8 } = {}) {
    const g = G();
    box(g, [len, 0.25, 1.4], [0, 1.0, 0], DARKWOOD);
    box(g, [len, 1.6, 0.25], [0, 1.9, -0.6], DARKWOOD);
    return g;
  },
  seats({ rows = 4, cols = 8, color = '#8e1b2b' } = {}) { // theatre seats
    const g = G();
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const x = (j - (cols - 1) / 2) * 1.8, z = i * 2.4, y = i * 0.6;
      box(g, [1.6, 0.4, 1.4], [x, y + 1.0, z], color);
      box(g, [1.6, 1.8, 0.3], [x, y + 1.8, z + 0.7], color);
    }
    return g;
  },
  screen({ text = '', w = 16, h = 9, bg = '#f0eee8', fg = '#222' } = {}) {
    const g = G();
    box(g, [w + 0.6, h + 0.6, 0.2], [0, 0, -0.12], '#111');
    textPlane(g, [text], [w, h], [0, 0, 0], { w: 1024, h: Math.round((1024 * h) / w), bg, fg, size: 140, glow: 0.6 });
    return g;
  },
  tv({ text = '' } = {}) {
    const g = G();
    box(g, [3.2, 2.4, 1.6], [0, 0, 0], '#3a3330');
    textPlane(g, [text], [2.5, 1.8], [-0.2, 0, 0.81], { w: 256, h: 192, bg: '#9ad0e8', fg: '#123', size: 50, glow: 0.8 });
    return g;
  },
  monitor() { // hospital heart monitor
    const g = G();
    cyl(g, 0.1, 5, [0, 2.5, 0], '#999');
    box(g, [1.8, 1.4, 0.8], [0, 5.4, 0], '#ddd');
    textPlane(g, [''], [1.5, 1.0], [0, 5.4, 0.41], {
      w: 256, h: 170, bg: '#062', glow: 1,
      rule: (c) => { c.strokeStyle = '#5f5'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 100); c.lineTo(80, 100); c.lineTo(100, 30); c.lineTo(120, 150); c.lineTo(140, 100); c.lineTo(256, 100); c.stroke(); },
    });
    return g;
  },
  fireplace() {
    const g = G();
    box(g, [5, 4, 1.4], [0, 2, 0], '#8a4a3a');
    box(g, [3, 2.4, 0.2], [0, 1.4, 0.65], '#1a1210');
    box(g, [1.6, 0.9, 0.2], [0, 0.7, 0.7], mat('#ff8a2a', { e: 2 }));
    return g;
  },
  crate({ s = 1, color = '#a07848' } = {}) {
    const g = G();
    box(g, [2 * s, 2 * s, 2 * s], [0, s, 0], color);
    return g;
  },
  wave({ w = 30 } = {}) { // a breaking wave wall
    const g = G();
    for (let i = 0; i < 6; i++) box(g, [w, 1.2, 2], [0, i * 1.1, -i * 0.5], mat(i > 3 ? '#e8f6ff' : '#3a9ad8', { r: 0.2 }), [-8 * i, 0, 0]);
    return g;
  },
  gloves() { // a pair of boxing gloves to hold
    const g = G();
    box(g, [0.9, 0.9, 1.1], [-0.5, 0, 0], '#c0392b');
    box(g, [0.9, 0.9, 1.1], [0.5, 0, 0], '#c0392b');
    return g;
  },
};

export const PROP_NAMES = Object.keys(PROPS);
