// Load a glTF whose binary buffer is embedded as a base64 data: URI (our .gltf.json files)
// without any request to a data: address. The artifact viewer's security policy blocks
// fetch() of data: URIs, which is what GLTFLoader.load would do for the embedded buffer.
// We decode the buffer here, rebuild a GLB in memory and hand it to GLTFLoader.parse.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const pad4 = (n) => (n + 3) & ~3;

export async function loadEmbeddedGltf(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Model request failed: HTTP ${res.status}`);
  const json = await res.json();
  if (json.buffers?.length !== 1) throw new Error('Expected exactly one buffer');
  const m = /^data:[^,]*;base64,(.*)$/s.exec(json.buffers[0].uri || '');
  if (!m) throw new Error('Expected an embedded base64 buffer');
  const raw = atob(m[1]);
  const bin = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
  delete json.buffers[0].uri;
  json.buffers[0].byteLength = bin.length;

  const jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  const jLen = pad4(jsonBytes.length), bLen = pad4(bin.length);
  const glb = new Uint8Array(12 + 8 + jLen + 8 + bLen);
  const dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546c67, true);           // 'glTF'
  dv.setUint32(4, 2, true);
  dv.setUint32(8, glb.length, true);
  dv.setUint32(12, jLen, true);
  dv.setUint32(16, 0x4e4f534a, true);          // 'JSON'
  glb.fill(0x20, 20, 20 + jLen);               // pad JSON with spaces
  glb.set(jsonBytes, 20);
  const o = 20 + jLen;
  dv.setUint32(o, bLen, true);
  dv.setUint32(o + 4, 0x004e4942, true);       // 'BIN\0'
  glb.set(bin, o + 8);
  return new Promise((resolve, reject) => new GLTFLoader().parse(glb.buffer, '', resolve, reject));
}
