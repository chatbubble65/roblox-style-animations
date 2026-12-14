// Outfits and faces for the biography avatars: accessories parented to the rig's bones.
// A look is { shirt, pants, acc: ['hair:long:#2a1a10', 'beard:#2a1a10', 'shades', 'jacket:#111', ...] }.
// Token = type[:variant][:#color]. Bone-local space equals world space at rest, offset to the bone's pivot:
//   Head pivot y 4.0 (head cube centre local y 0.62, half-size 0.61, face at +z 0.61),
//   UpperTorso 2.4 (torso centre local y 0.8, 2 x 1.6 x 1), LowerTorso 2.0, UpperArm (±1.5, 3.75),
//   LowerArm 3.0, Hand 2.35, UpperLeg (±0.5, 2.0), LowerLeg 1.0, Foot 0.3. Left is +x.
import * as THREE from 'three';

const SIDES = ['Left', 'Right'];
const sx = (side) => (side === 'Left' ? 1 : -1);

function part(list, bone, size, pos, material, rot) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot.map((d) => (d * Math.PI) / 180));
  m.castShadow = true;
  list.push([bone, m]);
  return m;
}
function cylPart(list, bone, r, h, pos, material, { r2, rot, seg = 24 } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), material);
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot.map((d) => (d * Math.PI) / 180));
  m.castShadow = true;
  list.push([bone, m]);
  return m;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.7, metalness: o.m ?? 0, emissive: o.e ? color : '#000', emissiveIntensity: o.e || 0 });

// Each builder: (variant, mainMaterial) -> [[boneName, mesh], ...]
export const ACC = {
  hair(v, M) {
    const L = [];
    const H = 'Head';
    if (v === 'buzz') { part(L, H, [1.26, 0.08, 1.26], [0, 1.24, 0], M); part(L, H, [1.26, 0.35, 0.06], [0, 1.05, -0.62], M); return L; }
    if (v === 'afro') { part(L, H, [1.9, 1.3, 1.7], [0, 1.3, -0.2], M); part(L, H, [0.4, 1.1, 1.3], [0.82, 0.7, -0.25], M); part(L, H, [0.4, 1.1, 1.3], [-0.82, 0.7, -0.25], M); return L; }
    if (v === 'spiky') { // big 80s rock hair
      part(L, H, [1.5, 0.5, 1.5], [0, 1.35, -0.05], M);
      for (let i = 0; i < 7; i++) { const a = -60 + i * 20; part(L, H, [0.35, 1.1, 0.35], [Math.sin((a * Math.PI) / 180) * 0.6, 1.6, -0.2 + (i % 2) * 0.3], M, [0, 0, -a * 0.9]); }
      part(L, H, [0.35, 1.5, 1.2], [0.8, 0.6, -0.2], M, [0, 0, -8]); part(L, H, [0.35, 1.5, 1.2], [-0.8, 0.6, -0.2], M, [0, 0, 8]);
      part(L, H, [1.5, 1.6, 0.35], [0, 0.6, -0.75], M);
      return L;
    }
    part(L, H, [1.32, 0.3, 1.32], [0, 1.3, -0.02], M);
    part(L, H, [1.32, 0.85, 0.14], [0, 0.95, -0.66], M);
    part(L, H, [0.12, 0.55, 1.1], [0.66, 1.0, -0.1], M);
    part(L, H, [0.12, 0.55, 1.1], [-0.66, 1.0, -0.1], M);
    if (v === 'part' || v === 'slick') part(L, H, [1.32, 0.2, 0.25], [0.12, 1.2, 0.58], M, [0, 0, v === 'part' ? -6 : 0]);
    else if (v !== 'bald-top') part(L, H, [1.32, 0.22, 0.14], [0, 1.12, 0.62], M);
    if (v === 'long') { part(L, H, [1.34, 1.7, 0.2], [0, 0.45, -0.68], M); part(L, H, [0.16, 1.3, 0.8], [0.69, 0.55, -0.25], M); part(L, H, [0.16, 1.3, 0.8], [-0.69, 0.55, -0.25], M); }
    if (v === 'mid') { part(L, H, [1.34, 1.0, 0.2], [0, 0.7, -0.68], M); part(L, H, [0.16, 0.9, 0.9], [0.69, 0.7, -0.2], M); part(L, H, [0.16, 0.9, 0.9], [-0.69, 0.7, -0.2], M); }
    if (v === 'ponytail') { part(L, H, [0.4, 1.4, 0.4], [0, 0.6, -0.85], M, [-15, 0, 0]); }
    if (v === 'bun') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8), M); b.position.set(0, 1.45, -0.55); L.push([H, b]); }
    if (v === 'curly') for (let i = 0; i < 9; i++) part(L, H, [0.3, 0.3, 0.3], [-0.5 + (i % 3) * 0.5, 1.5, -0.45 + Math.floor(i / 3) * 0.45], M);
    if (v === 'wild') for (let i = 0; i < 6; i++) part(L, H, [0.35, 0.6, 0.35], [-0.5 + (i % 3) * 0.5, 1.55, -0.3 + Math.floor(i / 3) * 0.5], M, [i * 9 - 20, 0, i * 13 - 30]);
    return L;
  },
  hat(v, M) {
    const L = [], H = 'Head';
    if (v === 'fedora') { cylPart(L, H, 1.05, 0.08, [0, 1.26, 0], M); cylPart(L, H, 0.68, 0.62, [0, 1.58, 0], M, { r2: 0.6 }); cylPart(L, H, 0.7, 0.14, [0, 1.36, 0], std('#111')); }
    else if (v === 'bowler') { cylPart(L, H, 0.92, 0.07, [0, 1.25, 0], M); const d = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M); d.position.set(0, 1.27, 0); d.scale.set(1, 1.05, 1); d.castShadow = true; L.push([H, d]); }
    else if (v === 'top') { cylPart(L, H, 0.95, 0.07, [0, 1.25, 0], M); cylPart(L, H, 0.62, 1.4, [0, 1.98, 0], M); }
    else if (v === 'cap') { part(L, H, [1.34, 0.36, 1.34], [0, 1.36, 0], M); part(L, H, [1.1, 0.08, 0.75], [0, 1.2, 0.95], M); }
    else if (v === 'cowboy') { cylPart(L, H, 1.3, 0.08, [0, 1.25, 0], M); cylPart(L, H, 0.66, 0.7, [0, 1.6, 0], M); }
    else if (v === 'beanie') { part(L, H, [1.34, 0.55, 1.34], [0, 1.3, 0], M); }
    else if (v === 'chef') { cylPart(L, H, 0.66, 1.2, [0, 1.8, 0], M, { r2: 0.8 }); }
    else if (v === 'helmet') { // tin helmet (WWI)
      cylPart(L, H, 1.0, 0.06, [0, 1.25, 0], M); const d = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M); d.position.set(0, 1.25, 0); L.push([H, d]);
    } else if (v === 'football') {
      part(L, H, [1.5, 0.9, 1.5], [0, 1.15, -0.05], M); part(L, H, [0.15, 1.1, 1.4], [0.75, 0.7, -0.1], M); part(L, H, [0.15, 1.1, 1.4], [-0.75, 0.7, -0.1], M);
      for (const y of [0.3, 0.5]) part(L, H, [1.4, 0.07, 0.07], [0, y, 0.8], std('#ddd'));
    } else if (v === 'crown') {
      const gold = std('#e8b923', { m: 0.8, r: 0.3, e: 0.15 });
      part(L, H, [1.3, 0.3, 1.3], [0, 1.35, 0], gold);
      for (const [x, z] of [[-0.55, 0.55], [0, 0.6], [0.55, 0.55], [-0.6, 0], [0.6, 0]]) part(L, H, [0.22, 0.4, 0.1], [x, 1.65, z], gold);
    } else if (v === 'band') { part(L, H, [1.28, 0.18, 1.28], [0, 1.02, 0], M); part(L, H, [0.15, 0.6, 0.08], [0.2, 0.75, -0.68], M, [0, 0, 20]); }
    else if (v === 'hood') { // a cloak hood
      part(L, H, [1.55, 0.22, 1.5], [0, 1.36, -0.08], M); part(L, H, [0.2, 1.5, 1.5], [0.78, 0.6, -0.08], M); part(L, H, [0.2, 1.5, 1.5], [-0.78, 0.6, -0.08], M); part(L, H, [1.55, 1.5, 0.2], [0, 0.6, -0.8], M);
    }
    return L;
  },
  mustache(v, M) { const L = []; part(L, 'Head', v === 'small' ? [0.22, 0.13, 0.08] : [0.56, 0.13, 0.08], [0, 0.535, 0.64], M); return L; },
  goatee(v, M) { const L = []; part(L, 'Head', [0.56, 0.12, 0.08], [0, 0.535, 0.64], M); part(L, 'Head', [0.3, 0.26, 0.08], [0, 0.2, 0.64], M); part(L, 'Head', [0.08, 0.3, 0.08], [0.24, 0.38, 0.64], M); part(L, 'Head', [0.08, 0.3, 0.08], [-0.24, 0.38, 0.64], M); return L; },
  beard(v, M) {
    const L = [];
    part(L, 'Head', [1.24, 0.24, 0.1], [0, 0.15, 0.63], M);
    part(L, 'Head', [0.1, 0.55, 0.9], [0.64, 0.36, 0.15], M);
    part(L, 'Head', [0.1, 0.55, 0.9], [-0.64, 0.36, 0.15], M);
    part(L, 'Head', [0.5, 0.1, 0.08], [0, 0.53, 0.64], M);
    if (v === 'full') part(L, 'Head', [1.0, 0.5, 0.1], [0, 0.05, 0.6], M);
    return L;
  },
  shades(v, M) {
    const L = [];
    const dark = std('#0a0a0d', { r: 0.15, m: 0.5 });
    part(L, 'Head', [0.42, 0.26, 0.06], [0.24, 0.74, 0.65], dark);
    part(L, 'Head', [0.42, 0.26, 0.06], [-0.24, 0.74, 0.65], dark);
    part(L, 'Head', [1.26, 0.06, 0.06], [0, 0.86, 0.65], dark);
    part(L, 'Head', [0.05, 0.06, 1.2], [0.64, 0.82, 0.05], dark);
    part(L, 'Head', [0.05, 0.06, 1.2], [-0.64, 0.82, 0.05], dark);
    return L;
  },
  glasses(v, M) { // thin dark frames; v = 'round' | 'square'
    const L = [];
    for (const x of [-0.24, 0.24]) {
      if (v === 'round') { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 6, 16), M); r.position.set(x, 0.72, 0.66); L.push(['Head', r]); }
      else { part(L, 'Head', [0.4, 0.05, 0.05], [x, 0.86, 0.66], M); part(L, 'Head', [0.4, 0.05, 0.05], [x, 0.58, 0.66], M); part(L, 'Head', [0.05, 0.3, 0.05], [x - 0.18, 0.72, 0.66], M); part(L, 'Head', [0.05, 0.3, 0.05], [x + 0.18, 0.72, 0.66], M); }
    }
    part(L, 'Head', [0.1, 0.04, 0.04], [0, 0.76, 0.66], M);
    part(L, 'Head', [0.04, 0.05, 1.2], [0.64, 0.8, 0.05], M);
    part(L, 'Head', [0.04, 0.05, 1.2], [-0.64, 0.8, 0.05], M);
    return L;
  },
  mask(v, M) { // a metal face mask with eye slits
    const L = [];
    part(L, 'Head', [1.32, 1.3, 0.1], [0, 0.62, 0.67], M);
    for (const x of [-0.25, 0.25]) part(L, 'Head', [0.32, 0.09, 0.04], [x, 0.74, 0.73], std('#050505'));
    part(L, 'Head', [0.4, 0.07, 0.04], [0, 0.35, 0.73], std('#1a1a1a'));
    for (let i = 0; i < 4; i++) part(L, 'Head', [0.05, 0.25, 0.03], [-0.15 + i * 0.1, 0.2, 0.73], std('#555'));
    return L;
  },
  lashes(v, M) { const L = []; for (const x of [-0.22, 0.22]) part(L, 'Head', [0.24, 0.05, 0.03], [x + Math.sign(x) * 0.03, 0.88, 0.63], M, [0, 0, Math.sign(x) * -12]); return L; },
  lipstick(v, M) { const L = []; part(L, 'Head', [0.62, 0.22, 0.02], [0.02, 0.41, 0.626], std('#f5cd30')); for (const [x, y] of [[-0.2, 0.45], [-0.1, 0.41], [0, 0.4], [0.1, 0.41], [0.2, 0.45]]) part(L, 'Head', [0.12, 0.08, 0.03], [x, y, 0.636], M); return L; },
  jacket(v, M) {
    const L = [];
    part(L, 'UpperTorso', [2.08, 1.64, 1.08], [0, 0.8, 0], M);
    const shirt = std(v === 'black-shirt' ? '#111' : '#f4f4f0');
    part(L, 'UpperTorso', [0.5, 1.05, 0.04], [0, 1.08, 0.545], shirt, [0, 0, 0]);
    part(L, 'UpperTorso', [0.26, 0.9, 0.05], [0.33, 1.15, 0.55], M, [0, 0, -16]);
    part(L, 'UpperTorso', [0.26, 0.9, 0.05], [-0.33, 1.15, 0.55], M, [0, 0, 16]);
    for (const s of SIDES) {
      part(L, `${s}UpperArm`, [1.06, 1.04, 1.06], [0, -0.25, 0], M);
      part(L, `${s}LowerArm`, [0.99, 0.55, 0.99], [0, -0.27, 0], M);
    }
    if (v === 'long') { // long coat tails
      part(L, 'LowerTorso', [2.12, 2.6, 0.12], [0, -0.9, -0.56], M);
      part(L, 'LowerTorso', [0.12, 2.6, 1.0], [1.04, -0.9, -0.05], M);
      part(L, 'LowerTorso', [0.12, 2.6, 1.0], [-1.04, -0.9, -0.05], M);
    }
    return L;
  },
  tie(v, M) { const L = []; part(L, 'UpperTorso', [0.2, 1.0, 0.04], [0, 0.95, 0.57], M); part(L, 'UpperTorso', [0.26, 0.18, 0.06], [0, 1.47, 0.57], M); return L; },
  bowtie(v, M) { const L = []; part(L, 'UpperTorso', [0.24, 0.2, 0.06], [-0.14, 1.5, 0.57], M, [0, 0, 12]); part(L, 'UpperTorso', [0.24, 0.2, 0.06], [0.14, 1.5, 0.57], M, [0, 0, -12]); part(L, 'UpperTorso', [0.1, 0.1, 0.08], [0, 1.5, 0.58], M); return L; },
  stringtie(v, M) { const L = []; part(L, 'UpperTorso', [0.36, 0.12, 0.06], [0, 1.52, 0.57], M); part(L, 'UpperTorso', [0.05, 0.6, 0.04], [0.06, 1.2, 0.57], M, [0, 0, -6]); part(L, 'UpperTorso', [0.05, 0.6, 0.04], [-0.06, 1.2, 0.57], M, [0, 0, 6]); return L; },
  skirt(v, M) { const L = []; part(L, 'LowerTorso', [2.3, v === 'long' ? 2.2 : 1.35, 1.2], [0, v === 'long' ? -0.85 : -0.45, 0], M); return L; },
  apron(v, M) { const L = []; part(L, 'LowerTorso', [1.6, 1.9, 0.05], [0, -0.55, 0.54], M); part(L, 'UpperTorso', [1.2, 1.1, 0.05], [0, 0.9, 0.54], M); return L; },
  armor(v, M) { // red-and-gold suit of armour (generic), glowing chest light, gold face plate
    const L = [];
    const gold = std('#e0b030', { m: 0.8, r: 0.3 });
    const glow = new THREE.MeshBasicMaterial({ color: '#bff6ff' });
    part(L, 'UpperTorso', [2.1, 1.66, 1.1], [0, 0.8, 0], M);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20), glow);
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 1.0, 0.57); L.push(['UpperTorso', ring]);
    part(L, 'UpperTorso', [1.2, 0.2, 0.05], [0, 0.45, 0.56], gold);
    part(L, 'LowerTorso', [2.06, 0.5, 1.06], [0, 0.2, 0], gold);
    for (const s of SIDES) {
      part(L, `${s}UpperArm`, [1.08, 1.04, 1.08], [0, -0.25, 0], M);
      part(L, `${s}LowerArm`, [1.02, 0.66, 1.02], [0, -0.32, 0], gold);
      part(L, `${s}Hand`, [0.98, 0.4, 0.98], [0, -0.18, 0], M);
      part(L, `${s}UpperLeg`, [1.04, 1.02, 1.04], [0, -0.5, 0], M);
      part(L, `${s}LowerLeg`, [1.0, 0.72, 1.0], [0, -0.35, 0], gold);
      part(L, `${s}Foot`, [1.02, 0.32, 1.2], [0, -0.15, 0.08], M);
    }
    part(L, 'Head', [1.32, 1.32, 1.32], [0, 0.62, -0.02], M);
    part(L, 'Head', [1.0, 1.0, 0.06], [0, 0.6, 0.66], gold);
    for (const x of [-0.24, 0.24]) part(L, 'Head', [0.28, 0.08, 0.03], [x, 0.76, 0.7], glow);
    return L;
  },
  cloak(v, M) { // long cloak from the shoulders
    const L = [];
    part(L, 'UpperTorso', [2.3, 2.2, 0.15], [0, 0.6, -0.62], M);
    part(L, 'LowerTorso', [2.4, 2.6, 0.15], [0, -1.0, -0.66], M);
    part(L, 'UpperTorso', [2.4, 0.3, 1.3], [0, 1.55, 0], M);
    return L;
  },
  gloves(v, M) { const L = []; for (const s of SIDES) { part(L, `${s}Hand`, [1.15, 1.0, 1.25], [0, -0.25, 0.08], M); part(L, `${s}LowerArm`, [1.0, 0.3, 1.0], [0, -0.55, 0], std('#f4f4f0')); } return L; },
  brace(v, M) { // a metal leg brace on the left leg
    const L = [];
    for (const x of [0.54, -0.54]) { part(L, 'LeftLowerLeg', [0.08, 1.0, 0.08], [x, -0.35, 0], M); part(L, 'LeftUpperLeg', [0.08, 1.0, 0.08], [x, -0.5, 0], M); }
    for (const y of [-0.15, -0.6]) part(L, 'LeftLowerLeg', [1.08, 0.12, 1.08], [0, y, 0], std('#6a4a30'));
    part(L, 'LeftUpperLeg', [1.08, 0.12, 1.08], [0, -0.3, 0], std('#6a4a30'));
    part(L, 'LeftFoot', [1.06, 0.36, 1.25], [0, -0.13, 0.08], std('#3a2a20'));
    return L;
  },
  medal(v, M) { // 1..3 gold medals on the chest
    const L = [];
    const n = Number(v) || 1;
    const gold = std('#e8b923', { m: 0.85, r: 0.25, e: 0.2 });
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.55;
      part(L, 'UpperTorso', [0.12, 0.7, 0.04], [x - 0.1, 1.25, 0.55], std('#2a5bd7'), [0, 0, -12]);
      part(L, 'UpperTorso', [0.12, 0.7, 0.04], [x + 0.1, 1.25, 0.55], std('#e04040'), [0, 0, 12]);
      cylPart(L, 'UpperTorso', 0.22, 0.06, [x, 0.8, 0.57], gold, { rot: [90, 0, 0] });
    }
    return L;
  },
  belt(v, M) { // championship belt
    const L = [];
    part(L, 'LowerTorso', [2.06, 0.38, 1.06], [0, 0.32, 0], std('#111'));
    part(L, 'LowerTorso', [1.0, 0.7, 0.08], [0, 0.32, 0.55], std('#e8b923', { m: 0.85, r: 0.25, e: 0.15 }));
    return L;
  },
  waist(v, M) { const L = []; part(L, 'LowerTorso', [2.02, 0.16, 1.02], [0, 0.38, 0], M); return L; }, // waistband / karate belt
  shoes(v, M) { const L = []; for (const s of SIDES) part(L, `${s}Foot`, [1.03, 0.33, 1.22], [0, -0.14, 0.09], M); return L; },
  socks(v, M) { const L = []; for (const s of SIDES) part(L, `${s}LowerLeg`, [0.98, 0.3, 0.98], [0, -0.55, 0], M); return L; },
  bandage(v, M) { const L = []; part(L, 'Head', [1.3, 0.3, 1.3], [0, 1.02, 0], M, [0, 0, 8]); return L; },
  sweatband(v, M) { const L = []; part(L, 'Head', [1.27, 0.16, 1.27], [0, 1.05, 0], M); return L; },
  tattoo(v, M) { const L = []; for (let i = 0; i < 3; i++) part(L, 'Head', [0.06, 0.18, 0.02], [0.38 + i * 0.07, 0.8 - i * 0.04, 0.625], M, [0, 0, -30 + i * 20]); return L; },
  collar(v, M) { const L = []; part(L, 'UpperTorso', [1.1, 0.25, 0.9], [0, 1.6, 0.06], M); return L; }, // shirt collar
  sash(v, M) { const L = []; part(L, 'UpperTorso', [0.35, 2.2, 1.1], [0, 0.8, 0], M, [0, 0, 38]); return L; },
  vest(v, M) { const L = []; part(L, 'UpperTorso', [2.06, 1.62, 1.06], [0, 0.8, 0], M); return L; },
  // (bone scale, no mesh) the left arm is gone below the shoulder
  noarmL() { return []; },
  // cheek blush (kids)
  blush(v, M) { const L = []; for (const x of [-0.38, 0.38]) part(L, 'Head', [0.2, 0.1, 0.02], [x, 0.5, 0.625], M); return L; },
};

// ---------------------------------------------------------------- faces (expressions)
// Every avatar gets all of these; one is shown at a time ('smirk' = the model's own mouth).
const MOUTHS = {
  happy: [[-0.22, 0.47, 0.1], [-0.11, 0.41, 0.12], [0.0, 0.39, 0.14], [0.11, 0.41, 0.12], [0.22, 0.47, 0.1]],
  sad: [[-0.22, 0.36, 0.1], [-0.11, 0.42, 0.12], [0.0, 0.44, 0.14], [0.11, 0.42, 0.12], [0.22, 0.36, 0.1]],
  flat: [[0, 0.42, 0.4]],
};
export function buildFaces(skinColor) {
  const skin = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 });
  const ink = new THREE.MeshStandardMaterial({ color: '#080808', roughness: 0.4 });
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });
  const tearM = new THREE.MeshStandardMaterial({ color: '#6fc8ff', roughness: 0.1, emissive: '#3a9ad8', emissiveIntensity: 0.6 });
  const faces = {};
  const mk = (name, fn) => {
    const g = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.02), skin);
    cover.position.set(0.02, 0.41, 0.627);
    g.add(cover);
    fn(g);
    g.visible = false;
    faces[name] = g;
  };
  const bits = (g, list, z = 0.638, m = ink) => list.forEach(([x, y, w]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.075, 0.02), m); b.position.set(x, y, z); g.add(b); });
  const brows = (g, tilt, y = 0.94) => [-0.22, 0.22].forEach((x) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.055, 0.02), ink); b.position.set(x, y, 0.632); b.rotation.z = (Math.sign(x) * tilt * Math.PI) / 180; g.add(b); });
  mk('happy', (g) => bits(g, MOUTHS.happy));
  mk('grin', (g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.02), ink); m.position.set(0, 0.42, 0.638); g.add(m); const t = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.02), white); t.position.set(0, 0.49, 0.645); g.add(t); brows(g, 0, 0.97); });
  mk('sad', (g) => { bits(g, MOUTHS.sad); brows(g, 16); });
  mk('cry', (g) => {
    bits(g, MOUTHS.sad); brows(g, 18);
    for (const x of [-0.25, 0.25]) for (let k = 0; k < 2; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.02), tearM); t.position.set(x, 0.56 - k * 0.16, 0.64); t.userData.tear = k; g.add(t); }
  });
  mk('shock', (g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.02), ink); m.position.set(0, 0.4, 0.638); g.add(m); brows(g, -8, 1.0); });
  mk('angry', (g) => { bits(g, MOUTHS.flat); brows(g, -20, 0.9); });
  mk('flat', (g) => bits(g, MOUTHS.flat));
  mk('determined', (g) => { bits(g, [[0.02, 0.42, 0.34]]); brows(g, -10, 0.92); });
  mk('closed', (g) => {
    bits(g, MOUTHS.flat);
    for (const x of [-0.22, 0.22]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.03), skin); c.position.set(x, 0.72, 0.63); g.add(c); }
    bits(g, [[-0.22, 0.68, 0.2], [0.22, 0.68, 0.2]], 0.648);
  });
  mk('sleep', (g) => {
    for (const x of [-0.22, 0.22]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.03), skin); c.position.set(x, 0.72, 0.63); g.add(c); }
    bits(g, [[-0.22, 0.68, 0.2], [0.22, 0.68, 0.2], [0, 0.42, 0.16]], 0.648);
  });
  return faces;
}

// Parse 'type:variant:#color' tokens.
export function parseToken(tok) {
  const parts = tok.split(':');
  const type = parts[0];
  let variant = '', color = null;
  for (const p of parts.slice(1)) (p.startsWith('#') ? (color = p) : (variant = p));
  return { type, variant, color, key: `${type}:${variant}` };
}

export const DEFAULT_COLORS = {
  hair: '#2a1a10', hat: '#2a2a2e', mustache: '#2a1a10', goatee: '#2a1a10', beard: '#2a1a10', glasses: '#111111', mask: '#9aa0a8',
  lashes: '#111111', lipstick: '#c0233a', jacket: '#1d1d22', tie: '#7a1d1d', bowtie: '#111111', stringtie: '#111111', skirt: '#c0392b',
  apron: '#f4f4f0', armor: '#b3161e', cloak: '#1f5a2a', gloves: '#c0392b', brace: '#9aa0a8', waist: '#f4f4f0', shoes: '#1d1d1d',
  socks: '#f4f4f0', bandage: '#f4f4f0', sweatband: '#d63031', tattoo: '#1a1a1a', collar: '#f4f4f0', sash: '#d63031', vest: '#3a3a3a', blush: '#ff9aa8',
};
