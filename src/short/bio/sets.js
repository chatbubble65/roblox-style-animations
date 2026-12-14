// Sets for the biography shorts. SETS[name](opts) -> THREE.Group, centred on the origin, ground at y = 0,
// the camera usually looking from +z. A set can animate: group.userData.update(u, t) (u = time in the scene).
import * as THREE from 'three';
import { PROPS, box, cyl, ball, mat, textPlane } from './props.js';

const G = () => new THREE.Group();
function put(g, name, pos = [0, 0, 0], opts = {}, rotY = 0, s = 1) {
  const o = PROPS[name](opts);
  o.position.set(...pos);
  o.rotation.y = (rotY * Math.PI) / 180;
  o.scale.setScalar(s);
  g.add(o);
  return o;
}
function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function floor(g, color, size = 80, y = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat(color, { r: 0.9 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.receiveShadow = true;
  g.add(m);
  return m;
}
function wall(g, color, { z = -7, w = 60, h = 26, x = 0 } = {}) {
  return box(g, [w, h, 0.4], [x, h / 2, z], color);
}
function tiles(g, colors, { n = 8, size = 3, y = 0.01 } = {}) {
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat(colors[(i + j + 2 * n) % colors.length], { r: 0.6 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set((i + 0.5) * size, y, (j + 0.5) * size);
    m.receiveShadow = true;
    g.add(m);
  }
}

// An audience: instanced blocky people (bodies + heads), bobbing with `hype` (0..1).
export function crowdGroup({ n = 120, x0 = -20, x1 = 20, z0 = 6, z1 = 14, y = 0, rise = 0, colors = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#ecf0f1', '#e67e22', '#34495e'], skin = '#f5cd30', seed = 5, scale = 1, hype = 0.6, face = 1 } = {}) {
  const g = G();
  const r = rng(seed);
  const bodyGeo = new THREE.BoxGeometry(1.8 * scale, 2.2 * scale, 1.0 * scale);
  const headGeo = new THREE.BoxGeometry(1.1 * scale, 1.1 * scale, 1.1 * scale);
  const armGeo = new THREE.BoxGeometry(0.5 * scale, 1.6 * scale, 0.5 * scale);
  armGeo.translate(0, 0.7 * scale, 0);
  const bodies = new THREE.InstancedMesh(bodyGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n);
  const heads = new THREE.InstancedMesh(headGeo, new THREE.MeshStandardMaterial({ color: skin, roughness: 0.6 }), n);
  const arms = new THREE.InstancedMesh(armGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n * 2);
  const people = [];
  const col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const zz = z0 + r() * (z1 - z0);
    const p = { x: x0 + r() * (x1 - x0), z: zz, y: y + rise * ((zz - z0) / Math.max(1, z1 - z0)), ph: r() * 6.3, th: r(), yaw: (r() - 0.5) * 0.5 + face * 0 };
    people.push(p);
    col.set(colors[Math.floor(r() * colors.length)]);
    bodies.setColorAt(i, col);
    arms.setColorAt(i * 2, col);
    arms.setColorAt(i * 2 + 1, col);
  }
  [bodies, heads, arms].forEach((m) => { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; g.add(m); });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  g.userData.hype = hype;
  g.userData.update = (u) => {
    const h = g.userData.hype;
    people.forEach((p, i) => {
      const on = h > p.th * 0.9;
      const jump = on ? Math.abs(Math.sin(u * 6 + p.ph)) * 0.5 * h * scale : Math.sin(u * 1.5 + p.ph) * 0.03;
      Q.setFromEuler(E.set(0, p.yaw * face + (face < 0 ? Math.PI : 0), 0));
      bodies.setMatrixAt(i, M.compose(V.set(p.x, p.y + 1.1 * scale + jump, p.z), Q, S));
      heads.setMatrixAt(i, M.compose(V.set(p.x, p.y + 2.8 * scale + jump, p.z), Q, S));
      const raise = on ? Math.min(1, (h - p.th * 0.9) * 3) : 0;
      for (const k of [0, 1]) {
        const sx = k ? 1 : -1;
        Q.setFromEuler(E.set(0, 0, sx * (0.2 + raise * (2.6 + 0.3 * Math.sin(u * 9 + p.ph + k)))));
        arms.setMatrixAt(i * 2 + k, M.compose(V.set(p.x + sx * 1.15 * scale, p.y + 1.6 * scale + jump, p.z), Q, S));
      }
    });
    bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = arms.instanceMatrix.needsUpdate = true;
  };
  g.userData.update(0);
  return g;
}

function stageLights(g, colors = ['#ff4fb8', '#3fe0ff', '#ffd23f'], y = 15, z = -3) {
  box(g, [40, 0.5, 0.5], [0, y, z], '#2a2333');
  colors.forEach((c, i) => {
    const x = -12 + (24 * i) / Math.max(1, colors.length - 1);
    box(g, [1, 1.2, 1], [x, y - 0.8, z], '#222');
    ball(g, 0.45, [x, y - 1.4, z + 0.2], mat(c, { e: 3 }), 10);
  });
}

export const SETS = {
  // A dark void with a pool of light: hooks, memories, the closing question.
  void({ color = '#15121c', ring = '#2a2338' } = {}) {
    const g = G();
    floor(g, color, 120);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(7, 48), mat(ring, { r: 0.5 }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.01;
    disc.receiveShadow = true;
    g.add(disc);
    return g;
  },
  // An interior. kind picks the furniture.
  room({ kind = 'home', wallColor, floorColor, night = false } = {}) {
    const g = G();
    const K = {
      home: ['#e9d8b4', '#9a6a44'], poor: ['#9b9a8e', '#6b5a48'], bedroom: ['#b9cbe0', '#8a6a4a'], kitchen: ['#f0e6c8', '#c8c0b0'],
      classroom: ['#e8e0c8', '#a87a50'], hospital: ['#e8f0f0', '#c8d0d0'], office: ['#d8d0c0', '#6a4a30'], workhouse: ['#7d7468', '#4d463e'],
      cell: ['#8a8a84', '#6a6a66'], court: ['#8a5a3a', '#5a3a26'], gym: ['#9a5a44', '#7a6450'], dojo: ['#d8c49a', '#b08050'],
      backstage: ['#5a3a4a', '#3a2a2a'], diner: ['#f3e2b0', '#e6e6e6'], studio: ['#e0d8c8', '#8a6a4a'], church: ['#e8dcc0', '#6a4a30'],
    }[kind] || ['#e9d8b4', '#9a6a44'];
    const wc = wallColor || K[0], fc = floorColor || K[1];
    if (kind === 'diner' || kind === 'kitchen' || kind === 'hospital') tiles(g, [fc, kind === 'diner' ? '#222' : '#ffffff'], { size: 2.5 });
    else floor(g, fc, 80);
    wall(g, wc, { z: -7 });
    box(g, [60, 0.6, 0.2], [0, 0.3, -6.75], '#4a3a2a');
    // side walls for a box-room feel
    box(g, [0.4, 26, 30], [-14, 13, 8], wc);
    box(g, [0.4, 26, 30], [14, 13, 8], wc);
    const win = (x, y = 6.5, w = 4, h = 4) => { const o = put(g, 'window', [x, y, -6.75], { night, w, h }); return o; };
    switch (kind) {
      case 'home':
        win(-5); put(g, 'couch', [3, 0, -5], { color: '#6b7fa8' }); put(g, 'lamp', [8, 0, -5.5]); put(g, 'frame', [3, 7, -6.7]);
        put(g, 'tv', [-6, 1.8, -2], { text: '' }, 30); put(g, 'table', [-6, 0, -2], { w: 3, d: 2, h: 0.6 });
        break;
      case 'poor':
        win(5, 7, 3, 3); box(g, [5, 0.6, 3], [-4, 0.3, -4.5], '#8a8478'); box(g, [4, 0.3, 1], [-4, 0.75, -5.4], '#c8c0a8');
        cyl(g, 0.03, 3, [0, 12.5, -2], '#333', { seg: 4 }); ball(g, 0.35, [0, 11, -2], mat('#fff2c0', { e: 2 }), 10);
        box(g, [0.1, 3, 0.05], [-7, 9, -6.75], '#5a5448', [0, 0, 30]);
        put(g, 'crate', [6, 0, -4.5]);
        break;
      case 'bedroom':
        win(5); put(g, 'bed', [-3.5, 0, -3.5], { color: '#6c5ce7' }); put(g, 'lamp', [-8, 0, -6]); put(g, 'frame', [-3.5, 8, -6.7], { pic: '#f39c12' });
        break;
      case 'kitchen':
        win(-6); put(g, 'stove', [3, 0, -5.6]); put(g, 'table', [-3, 0, -1], { cloth: '#d8584a' }); put(g, 'chair', [-5.2, 0, -1], {}, 90); put(g, 'chair', [-0.8, 0, -1], {}, -90);
        box(g, [8, 0.3, 2], [3, 2.6, -6], '#c8b890');
        break;
      case 'classroom':
        put(g, 'chalkboard', [0, 7, -6.7], { text: ['A B C', '1 + 1 = 2'] });
        for (const x of [-6, 0, 6]) for (const z of [-1, 4]) put(g, 'schooldesk', [x, 0, z], {}, 180);
        win(-10, 6.5, 3, 4); win(10, 6.5, 3, 4);
        break;
      case 'hospital':
        put(g, 'bed', [0, 0, -3], { hospital: true, color: '#9ec8e8', frame: '#c8ccd0' }); put(g, 'monitor', [-3.5, 0, -5]);
        win(5, 7, 4, 3); box(g, [0.1, 10, 6], [-8, 5, -3], mat('#bcd8e0', { op: 0.85 }));
        break;
      case 'office': case 'studio':
        win(-6); put(g, 'desk', [0, 0, -3]); put(g, 'chair', [0, 0, -1.5], {}, 180); put(g, 'lamp', [2, 2.4, -3.8], {}, 0, 0.45);
        for (let i = 0; i < 5; i++) put(g, 'sketch', [-4 + i * 2.2, 8.5 + (i % 2) * 0.4, -6.7], { text: '' }, 0, 0.8);
        break;
      case 'workhouse':
        for (const x of [-9, -3, 3, 9]) { box(g, [3, 4, 0.1], [x, 14, -6.75], mat('#c8d0d8', { e: 0.3 })); }
        put(g, 'table', [0, 0, -2], { w: 18, d: 2.2, h: 2.2, color: '#5a4a3a' });
        put(g, 'pew', [0, 0, -4.2], { len: 18 }); put(g, 'pew', [0, -0.2, 0.2], { len: 18 }, 180);
        for (let i = 0; i < 6; i++) { cyl(g, 0.5, 0.5, [-7.5 + i * 3, 2.55, -2], '#888'); }
        break;
      case 'cell':
        box(g, [3, 2, 0.1], [0, 10, -6.75], mat('#a8c0d8', { e: 0.6 })); put(g, 'bars', [0, 9, -6.6], { w: 3, h: 2, gap: 0.6 });
        put(g, 'bunk', [-7, 0, -3.5]); put(g, 'toilet', [7, 0, -5.5]);
        put(g, 'bars', [0, 0, 6], { w: 30, h: 16, gap: 1.6 });
        break;
      case 'court':
        put(g, 'bench', [0, 0, -4.5]); put(g, 'rail', [0, 0, 3], { len: 24 });
        box(g, [5, 2.2, 0.1], [0, 10.5, -6.75], '#d8b048'); // seal
        for (const x of [-9, 9]) { cyl(g, 0.1, 9, [x, 4.5, -6], '#bbb'); box(g, [2.6, 1.8, 0.05], [x + 1.4, 8, -6], x < 0 ? '#2c4a8a' : '#a83232'); }
        break;
      case 'gym':
        put(g, 'ring', [0, -0.2, -14], { size: 16 }); put(g, 'bag', [-8, 0, -4]); put(g, 'bag', [9, 0, -3]);
        for (let i = 0; i < 6; i++) box(g, [2, 0.3, 0.6], [-6 + i * 2.4, 7.5, -6.7], '#333');
        win(0, 12, 8, 3);
        break;
      case 'dojo':
        for (const x of [-10, -4, 4, 10]) box(g, [1.2, 26, 1.2], [x, 13, -6], '#a8322a');
        box(g, [8, 0.4, 0.3], [0, 7, -6.6], DARK2);
        for (let i = 0; i < 5; i++) cyl(g, 0.08, 5, [-1.6 + i * 0.8, 9.6, -6.5], '#c8a060');
        for (const x of [-7, 7]) { cyl(g, 0.8, 1.6, [x, 13, -3], mat('#ff5a3a', { e: 1.2 })); }
        break;
      case 'backstage': {
        put(g, 'table', [0, 0, -5.2], { w: 8, d: 2, h: 2.6, color: '#4a3a3a' });
        box(g, [7, 5, 0.1], [0, 7.2, -6.7], mat('#b8d4e8', { r: 0.05, m: 0.6 }));
        for (let i = 0; i < 9; i++) { ball(g, 0.25, [-3.6 + i * 0.9, 9.9, -6.5], mat('#fff2c8', { e: 2 }), 8); ball(g, 0.25, [-3.6 + i * 0.9, 4.5, -6.5], mat('#fff2c8', { e: 2 }), 8); }
        for (const x of [-3.9, 3.9]) for (let k = 0; k < 6; k++) ball(g, 0.25, [x, 4.8 + k * 0.9, -6.5], mat('#fff2c8', { e: 2 }), 8);
        break;
      }
      case 'diner':
        box(g, [16, 3, 2.4], [0, 1.5, -2.5], '#c0392b'); box(g, [16.4, 0.3, 2.8], [0, 3.1, -2.5], '#ececec');
        for (let i = 0; i < 5; i++) put(g, 'stool', [-6 + i * 3, 0, 0]);
        put(g, 'fryer', [-4, 0, -5.8]); put(g, 'stove', [3, 0, -5.8]);
        put(g, 'sign', [0, 7.5, -6.6], { text: ['CAFE'], w: 6, h: 2, pole: 0, bg: '#c0392b', fg: '#fff', glow: 0.6 });
        break;
      case 'church':
        for (const z of [-1, 3, 7]) { put(g, 'pew', [-5, 0, z], { len: 7 }, 180); put(g, 'pew', [5, 0, z], { len: 7 }, 180); }
        for (const x of [-6, 6]) box(g, [2.4, 7, 0.1], [x, 9, -6.75], mat('#c8a0f0', { e: 0.5 }));
        box(g, [0.6, 4, 0.2], [0, 11, -6.7], '#d8b048'); box(g, [2.4, 0.6, 0.2], [0, 11.8, -6.7], '#d8b048');
        break;
      default: break;
    }
    return g;
  },
  // A city street at day or night.
  street({ night = false, kind = 'city', buildings } = {}) {
    const g = G();
    floor(g, '#3d3f44', 120);
    box(g, [120, 0.4, 7], [0, 0.2, -5.5], kind === 'london' ? '#8f887a' : '#a7a49c');
    for (let x = -60; x < 60; x += 6) box(g, [3, 0.02, 0.4], [x, 0.02, 4], '#e8d24a');
    const pal = kind === 'london' ? ['#6e5a4a', '#5a4a40', '#7a6a58', '#4e4844'] : kind === 'brooklyn' ? ['#8a4a3a', '#7a5040', '#9a6a4a', '#6a4a40'] : ['#8a8f9a', '#6a7a8a', '#9a8a7a', '#7a6a8a'];
    const r = rng(kind.length * 7 + 3);
    let x = -40;
    let i = 0;
    while (x < 40) {
      const w = 7 + Math.floor(r() * 4) * 1.5, h = 12 + r() * 14;
      const sign = buildings && buildings[i] ? buildings[i] : null;
      put(g, 'building', [x + w / 2, 0, -12], { w, h, d: 8, color: pal[i % pal.length], lit: night ? 0.45 : 0, seed: i * 13 + 1, sign });
      x += w + 0.2;
      i++;
    }
    for (const lx of [-14, 2, 18]) put(g, 'streetlamp', [lx, 0.4, -3.5], { on: night });
    put(g, 'hydrant', [-6, 0.4, -3]);
    if (kind === 'london') for (let k = 0; k < 6; k++) box(g, [0.5, 3, 0.5], [-30 + k * 12, 28, -13], '#3a3532');
    return g;
  },
  // Stages: club (brick + spot), theatre (curtains), concert (LED wall), awards (gold), comedy (brick + stool).
  stage({ kind = 'club', crowd = true, hype = 0.5, crowdColors } = {}) {
    const g = G();
    floor(g, '#121018', 140, -3);
    box(g, [30, 3, 14], [0, -1.5, -1], kind === 'awards' ? '#2a1f40' : '#5a3a22');
    if (kind === 'club' || kind === 'comedy') {
      for (let y = 0.5; y < 22; y += 1.0) for (let x = -20; x < 20; x += 2.0) box(g, [1.9, 0.9, 0.3], [x + (Math.round(y) % 2), y, -7.5], ['#7a3a2a', '#6a3224', '#82402e'][Math.floor((x + y * 3 + 40) % 3)]);
      if (kind === 'comedy') { put(g, 'stool', [2.5, 0, -2]); put(g, 'mic', [0, 0, 0.5]); }
    }
    if (kind === 'theatre') { put(g, 'curtain', [0, 0, -7], { color: '#8e1b2b' }); put(g, 'curtain', [-15, 0, -5], { w: 6, color: '#7a1626' }); put(g, 'curtain', [15, 0, -5], { w: 6, color: '#7a1626' }); }
    if (kind === 'awards') {
      put(g, 'curtain', [0, 0, -7.2], { color: '#c89a2a', w: 40, h: 22 });
      put(g, 'trophy', [-9, 0, -5], { s: 3.2 }); put(g, 'trophy', [9, 0, -5], { s: 3.2 });
    }
    if (kind === 'concert') {
      for (let i = 0; i < 9; i++) box(g, [3.2, 14, 0.2], [-14 + i * 3.5, 9, -7.5], mat(['#ff4fb8', '#3fe0ff', '#ffd23f'][i % 3], { e: 0.7 }));
      stageLights(g, ['#ff4fb8', '#3fe0ff', '#ffd23f', '#ffffff', '#ff4fb8']);
    } else stageLights(g, ['#fff0d8', '#ffd23f', '#fff0d8']);
    for (let x = -13; x <= 13; x += 2) ball(g, 0.2, [x, 0.1, 5.8], mat('#ffe8b0', { e: 2 }), 8);
    if (crowd) {
      const c = crowdGroup({ n: 70, x0: -16, x1: 16, z0: 9, z1: 16, y: -2.6, hype, face: -1, colors: crowdColors || ['#1a1a22', '#22202a', '#2a2430', '#1d1d26'], skin: '#2a2630' });
      g.add(c);
      g.userData.crowd = c;
      g.userData.update = (u) => c.userData.update(u);
    }
    return g;
  },
  // A huge outdoor crowd (stadium concert, wrestling arena).
  arena({ kind = 'concert', hype = 0.9, ring = false } = {}) {
    const g = G();
    floor(g, '#151320', 200, ring ? -1.6 : 0);
    if (ring) put(g, 'ring', [0, -1.6, 0], { size: 18 });
    else {
      box(g, [34, 2, 16], [0, 1, -2], '#1d1a26');
      for (let i = 0; i < 9; i++) box(g, [3.6, 16, 0.2], [-16 + i * 4, 10, -10], mat(['#ff4fb8', '#3fe0ff', '#ffd23f'][i % 3], { e: 0.8 }));
      stageLights(g, ['#ff4fb8', '#3fe0ff', '#ffd23f', '#ffffff', '#3fe0ff', '#ff4fb8'], 19, -6);
    }
    const crowds = [
      crowdGroup({ n: 150, x0: -40, x1: 40, z0: ring ? 13 : 10, z1: 34, y: ring ? -1.6 : -1, rise: ring ? 6 : 4, hype, face: -1, seed: 9 }),
      crowdGroup({ n: 90, x0: -50, x1: 50, z0: 36, z1: 60, y: 6, rise: 14, hype, face: -1, seed: 21, scale: 1.2 }),
    ];
    if (ring) crowds.push(crowdGroup({ n: 110, x0: -40, x1: 40, z0: -34, z1: -13, y: -1.6, rise: -6, hype, face: 1, seed: 33 }));
    crowds.forEach((c) => g.add(c));
    g.userData.crowds = crowds;
    g.userData.update = (u) => crowds.forEach((c) => c.userData.update(u));
    return g;
  },
  ring({ crowd = true, hype = 0.7, gym = false } = {}) {
    const g = G();
    floor(g, gym ? '#6a5a48' : '#141218', 160, -1.6);
    put(g, 'ring', [0, -1.6, 0], { size: 18 });
    if (gym) {
      wall(g, '#8a4a3a', { z: -16 });
      put(g, 'bag', [-14, 0, -10]); put(g, 'bag', [14, 0, -10]);
    }
    if (crowd) {
      const cs = [
        crowdGroup({ n: 100, x0: -30, x1: 30, z0: 12, z1: 28, y: -1.6, rise: 6, hype, face: -1, seed: 4, colors: ['#2a2a33', '#3a3240', '#22202a', '#443a44'] }),
        crowdGroup({ n: 100, x0: -30, x1: 30, z0: -28, z1: -12, y: -1.6, rise: -6, hype, face: 1, seed: 8, colors: ['#2a2a33', '#3a3240', '#22202a', '#443a44'] }),
      ];
      cs.forEach((c) => g.add(c));
      g.userData.crowds = cs;
      g.userData.update = (u) => cs.forEach((c) => c.userData.update(u));
    }
    for (const sx of [-1, 1]) box(g, [8, 0.6, 8], [sx * 4, 20, 0], mat('#fff8e0', { e: 0.4 }));
    return g;
  },
  filmset({ green = false } = {}) {
    const g = G();
    floor(g, '#2a2a2e', 120);
    if (green) { box(g, [30, 18, 0.3], [0, 9, -8], mat('#2fbf4a', { e: 0.15 })); const c = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), mat('#2fbf4a', { e: 0.15 })); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.02, -3); g.add(c); }
    else { wall(g, '#4a4a52', { z: -9 }); put(g, 'building', [-6, 0, -7], { w: 8, h: 12, d: 1, color: '#9a7a5a', seed: 3 }); put(g, 'building', [5, 0, -7], { w: 7, h: 10, d: 1, color: '#7a8a9a', seed: 5 }); }
    put(g, 'camera', [8, 0, 6], {}, -130); put(g, 'lightstand', [-9, 0, 4], {}, 140); put(g, 'lightstand', [10, 0, -2], {}, -110);
    put(g, 'dirchair', [-10, 0, 9], {}, 160);
    return g;
  },
  redcarpet({ flashes = true } = {}) {
    const g = G();
    floor(g, '#1a1418', 140);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(7, 80), mat('#b0182a', { r: 0.9 }));
    c.rotation.x = -Math.PI / 2; c.position.y = 0.02; c.receiveShadow = true; g.add(c);
    for (const sx of [-1, 1]) for (let z = -30; z < 20; z += 4) { cyl(g, 0.15, 2.6, [sx * 4.5, 1.3, z], '#d4a937', { m: 0.7 }); ball(g, 0.3, [sx * 4.5, 2.7, z], '#d4a937'); cyl(g, 0.12, 4, [sx * 4.5, 2.3, z + 2], '#8a1020', { rot: [90, 0, 0] }); }
    box(g, [40, 18, 0.3], [0, 9, -16], '#22202c');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) put(g, 'trophy', [-14 + i * 4, 3 + j * 4, -15.7], { s: 0.9 });
    const cs = [crowdGroup({ n: 40, x0: -16, x1: -7, z0: -14, z1: 14, hype: 0.7, face: 1, seed: 3, colors: ['#222', '#333', '#2a2a33'], skin: '#d8b050' }), crowdGroup({ n: 40, x0: 7, x1: 16, z0: -14, z1: 14, hype: 0.7, face: 1, seed: 7, colors: ['#222', '#333', '#2a2a33'], skin: '#d8b050' })];
    cs.forEach((x) => g.add(x));
    g.userData.update = (u) => cs.forEach((x) => x.userData.update(u));
    return g;
  },
  // A road that scrolls past (the car stays put): fields, desert, city, night, snow.
  road({ kind = 'fields', speed = 18 } = {}) {
    const g = G();
    const groundC = { fields: '#5a8f3a', desert: '#d8b878', city: '#4a4a50', night: '#1e2a1e', snow: '#e8eef2', mud: '#6a5a40' }[kind] || '#5a8f3a';
    floor(g, groundC, 400);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 400), mat(kind === 'mud' ? '#5a4a36' : '#333438', { r: 0.9 }));
    road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; g.add(road);
    const moving = G();
    g.add(moving);
    for (let z = -200; z < 200; z += 8) box(moving, [0.4, 0.03, 3.5], [0, 0.03, z], kind === 'mud' ? '#5a4a36' : '#f2d64a');
    const r = rng(11);
    for (let z = -200; z < 200; z += 9) {
      for (const sx of [-1, 1]) {
        const x = sx * (11 + r() * 16);
        if (kind === 'fields') r() < 0.5 ? put(moving, 'tree', [x, 0, z], { h: 5 + r() * 4 }) : put(moving, 'fence', [sx * 8.5, 0, z], { len: 8 }, 90);
        else if (kind === 'desert') r() < 0.4 && put(moving, 'rock', [x, 0, z], { s: 1 + r() * 2 });
        else if (kind === 'city' || kind === 'night') put(moving, 'building', [sx * 20, 0, z], { w: 8, h: 10 + r() * 20, d: 8, color: ['#5a5a66', '#6a5a50', '#4a5060'][Math.floor(r() * 3)], lit: kind === 'night' ? 0.5 : 0.05, seed: z + sx * 3 }, sx * 90);
        else if (kind === 'snow') r() < 0.5 && put(moving, 'tree', [x, 0, z], { h: 6, leaves: '#2a5a3a' });
        else if (kind === 'mud') r() < 0.3 && box(moving, [3 + r() * 4, 1 + r() * 3, 0.8], [x, 1, z], '#6a6058', [0, r() * 90, 0]);
      }
    }
    if (kind === 'desert') for (let i = 0; i < 5; i++) box(g, [30, 8 + i * 3, 10], [-80 + i * 40, 4, -160], '#c89868');
    g.userData.update = (u) => { moving.position.z = ((u * speed) % 72); };
    return g;
  },
  ocean({ beach = false, calm = false } = {}) {
    const g = G();
    const geo = new THREE.PlaneGeometry(240, 240, 80, 80);
    geo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#1f7fb8', roughness: 0.25, metalness: 0.1, flatShading: true }));
    water.receiveShadow = true;
    g.add(water);
    const base = geo.attributes.position.array.slice();
    if (beach) {
      const sand = box(g, [240, 2, 60], [0, -0.6, -48], '#e8d29a');
      sand.receiveShadow = true;
      put(g, 'palm', [-12, 0.4, -24]); put(g, 'palm', [10, 0.4, -30], { h: 13 }); put(g, 'palm', [24, 0.4, -22], { h: 9 });
    }
    const amp = calm ? 0.15 : 0.45;
    g.userData.update = (u) => {
      const p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        const x = base[i], z = base[i + 2];
        p[i + 1] = Math.sin(x * 0.15 + u * 1.6) * amp + Math.sin(z * 0.22 - u * 2.1) * amp * 0.7 + Math.sin((x + z) * 0.4 + u * 3) * 0.08;
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    };
    g.userData.update(0);
    return g;
  },
  track({ crowd = true, hype = 0.7 } = {}) {
    const g = G();
    floor(g, '#4a8f3a', 260);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(24, 300), mat('#b8452f', { r: 0.9 }));
    t.rotation.x = -Math.PI / 2; t.rotation.z = Math.PI / 2; t.position.y = 0.02; t.receiveShadow = true; g.add(t);
    for (let k = 0; k <= 6; k++) box(g, [300, 0.03, 0.15], [0, 0.04, -12 + k * 4], '#f4f4f4');
    if (crowd) {
      const c = crowdGroup({ n: 160, x0: -60, x1: 60, z0: -40, z1: -18, y: 0, rise: -12, hype, face: 1, seed: 17 });
      box(g, [140, 16, 26], [0, 4, -32], '#6a6a72', [-28, 0, 0]);
      g.add(c);
      g.userData.update = (u) => c.userData.update(u);
    }
    return g;
  },
  farm({ cotton = false, barn = true, animals = false, sunset = false } = {}) {
    const g = G();
    floor(g, cotton ? '#8a7a4a' : '#6aa84a', 300);
    if (cotton) put(g, 'cotton', [0, 0, -2], { rows: 7, cols: 14 });
    if (barn) put(g, 'barn', [-12, 0, -22]);
    put(g, 'fence', [0, 0, -12], { len: 40 });
    for (const x of [-30, 20, 34]) put(g, 'tree', [x, 0, -30], { h: 8 });
    if (animals) { put(g, 'animal', [5, 0, -6], { kind: 'cow' }, -30); put(g, 'animal', [-5, 0, -8], { kind: 'pig' }, 40); put(g, 'animal', [11, 0, -9], { kind: 'horse' }, -80); }
    if (sunset) ball(g, 6, [20, 10, -90], mat('#ffb04a', { e: 1.5 }));
    return g;
  },
  // Outdoors: grass, trees, an optional headstone (funerals), houses.
  park({ grave = false, graveText = 'R.I.P.', houses = false, ground = '#5a8f3a' } = {}) {
    const g = G();
    floor(g, ground, 300);
    for (const [x, z, h] of [[-12, -10, 8], [13, -14, 9], [-22, -24, 10], [24, -26, 8], [0, -34, 11]]) put(g, 'tree', [x, 0, z], { h });
    if (grave) { put(g, 'headstone', [0, 0, -3], { text: graveText }); for (const x of [-8, 8]) put(g, 'headstone', [x, 0, -8], { text: '' }, 0, 0.8); }
    if (houses) for (const x of [-20, 0, 20]) {
      const h = G();
      box(h, [12, 8, 8], [0, 4, 0], ['#d8c8a8', '#a8c0d8', '#e0b8a8'][Math.abs(x / 20)]);
      box(h, [13, 0.6, 9], [0, 8.3, 0], '#6a3a2a');
      box(h, [2.5, 4.5, 0.1], [0, 2.25, 4.02], DARK2);
      h.position.set(x, 0, -24);
      g.add(h);
    }
    return g;
  },
  // Night city lights far below a hilltop lookout (the Hollywood hills).
  hill() {
    const g = G();
    floor(g, '#2a2a20', 60, 0);
    box(g, [60, 0.4, 6], [0, 0.2, 2], '#3a3a3e');
    const lights = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), new THREE.MeshBasicMaterial(), 1400);
    const r = rng(77), M = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < 1400; i++) {
      lights.setMatrixAt(i, M.makeTranslation((r() - 0.5) * 260, -30 + r() * 2, -40 - r() * 160));
      lights.setColorAt(i, c.set(['#ffd98a', '#ffffff', '#ffb04a', '#ffe8c0'][i % 4]).multiplyScalar(1.5));
    }
    g.add(lights);
    put(g, 'rail', [0, 0, -4], { len: 40 });
    return g;
  },
  // High above the city on a clock tower ledge.
  tower() {
    const g = G();
    floor(g, '#4a4a50', 400, -60);
    put(g, 'clocktower', [0, -22, -6], { h: 30 });
    for (let i = 0; i < 18; i++) put(g, 'building', [-90 + i * 11, -60, -60 - (i % 3) * 20], { w: 9, h: 30 + (i * 37) % 40, d: 9, color: '#6a6a78', seed: i });
    box(g, [12, 0.8, 4], [0, 7.6, -0.5], '#9a8a70');
    put(g, 'pole', [9, -60, 4], { h: 69 });
    return g;
  },
  themepark() {
    const g = G();
    floor(g, '#d8c8a8', 300);
    put(g, 'castle', [0, 0, -40], {}, 0, 1.4);
    for (let i = 0; i < 12; i++) put(g, 'balloon', [-14 + (i % 6) * 5.5 + (i > 5 ? 2.5 : 0), 9 + (i % 3) * 1.4, -12 - Math.floor(i / 6) * 4], { color: ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22'][i % 6] });
    for (const x of [-22, 22]) put(g, 'tree', [x, 0, -22], { h: 7, leaves: '#3a9a4a' });
    const c = crowdGroup({ n: 60, x0: -24, x1: 24, z0: -20, z1: -6, hype: 0.5, face: 1, seed: 12 });
    g.add(c);
    g.userData.update = (u) => c.userData.update(u);
    return g;
  },
  gasstation({ night = false } = {}) {
    const g = G();
    floor(g, '#8a7a5a', 300);
    box(g, [200, 0.04, 12], [0, 0.02, 10], '#333438');
    box(g, [26, 0.1, 14], [0, 0.05, -4], '#9a9a96');
    const b = G();
    box(b, [16, 8, 8], [0, 4, 0], '#f0e8d8');
    box(b, [17, 0.8, 9], [0, 8.4, 0], '#c0392b');
    box(b, [4, 5, 0.1], [-4, 2.5, 4.02], mat('#a9d4f5', { e: night ? 0.8 : 0.2 }));
    box(b, [3, 5, 0.1], [3, 2.5, 4.02], DARK2);
    b.position.set(0, 0, -12);
    g.add(b);
    put(g, 'sign', [0, 9.6, -7.6], { text: ['CAFE & GAS'], w: 10, h: 1.8, pole: 0, bg: '#c0392b', fg: '#fff', glow: night ? 1 : 0.3 });
    put(g, 'pump', [-6, 0, -2]); put(g, 'pump', [6, 0, -2]);
    box(g, [20, 0.4, 10], [0, 7, -3], '#e8e0d0');
    for (const x of [-8, 8]) box(g, [0.5, 7, 0.5], [x, 3.5, 1], '#e8e0d0');
    put(g, 'sign', [-16, 0, 2], { text: ['GOOD FOOD'], w: 6, h: 2, pole: 6, bg: '#fff3c8', fg: '#c0392b' });
    return g;
  },
  // Inside a train or subway car.
  train({ kind = 'subway', night = true, speed = 30 } = {}) {
    const g = G();
    const subway = kind === 'subway';
    floor(g, subway ? '#5a5f68' : '#6a4a30', 80);
    wall(g, subway ? '#c8ccd0' : '#7a5236', { z: -5, h: 12 });
    box(g, [60, 0.4, 14], [0, 10, 0], subway ? '#e8ecef' : '#5a3a26');
    const win = [];
    for (let x = -24; x <= 24; x += 8) {
      const w = box(g, [6, 3.4, 0.1], [x, 6.2, -4.75], mat(night ? '#1a2238' : '#9fd6ff', { e: night ? 0.2 : 0.6 }));
      win.push(w);
    }
    if (subway) {
      box(g, [60, 1.2, 2], [0, 1.5, -3.8], '#3a6aa8');
      for (let x = -20; x <= 20; x += 10) cyl(g, 0.12, 10, [x, 5, 2], '#c8c8c8', { m: 0.7 });
      box(g, [60, 0.12, 0.12], [0, 8.5, 0], '#c8c8c8');
    } else {
      for (let x = -20; x <= 20; x += 6.5) { box(g, [4, 1.2, 2.4], [x, 1.4, -3.4], '#2e5a3a'); box(g, [4, 3, 0.6], [x, 2.8, -4.4], '#2e5a3a'); }
    }
    const streaks = G();
    g.add(streaks);
    for (let i = 0; i < 14; i++) box(streaks, [2 + (i % 3) * 2, 0.15, 0.05], [i * 7 - 50, 5.4 + (i % 4) * 0.5, -4.85], mat(night ? '#ffe0a0' : '#6a8a6a', { e: night ? 2 : 0 }));
    g.userData.update = (u) => { streaks.position.x = -((u * speed) % 98) + 49; };
    return g;
  },
  // A war-torn road in 1918 France.
  warroad() {
    const g = SETS.road({ kind: 'mud', speed: 0 });
    for (let i = 0; i < 6; i++) put(g, 'tree', [(i % 2 ? 1 : -1) * (14 + i * 3), 0, -20 - i * 8], { h: 7, leaves: '#5a5a40' });
    return g;
  },
  // Rooftop ledge at night or a city skyline (dreams, big moments).
  skyline({ night = true } = {}) {
    const g = G();
    floor(g, '#3a3a40', 60);
    box(g, [40, 1.2, 0.6], [0, 0.6, -6], '#5a5a60');
    for (let i = 0; i < 20; i++) put(g, 'building', [-100 + i * 11, -30, -60 - (i % 4) * 15], { w: 9, h: 40 + (i * 29) % 50, d: 9, color: '#4a4a5a', lit: night ? 0.5 : 0, seed: i * 5 });
    return g;
  },
};
const DARK2 = '#2a2420';
