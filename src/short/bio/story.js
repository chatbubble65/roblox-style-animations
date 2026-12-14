// Biography story helper (pure data, no THREE): turns a narration JSON (src/stories/<id>.json) and a
// shot list into a choreography object for ./scene.js, plus the soundtrack cues for make_audio.py.
//
//   export const KEANU = bio(json, { looks, scenes: [shot | [shot, shot...] per narration line] })
//
// A shot: { set, setOpts, mood, grade, cam, actors, props, fx, music, sfx, from }
//   Times inside a shot ("specs"):  number = seconds after the shot starts,  '40%' = share of the shot,
//   '@word' / '@word+0.3' = when that word of the line is spoken,  'end-0.5' = before the shot ends.
//   A line can hold several shots; the 2nd and later need `from` (a spec measured in the line's window).
export const GAP_SPLIT = 0.5; // a cut sits halfway through the pause between two lines

export function bio(json, def) {
  const L = json.lines;
  const D = json.duration;
  const s = L.map((l) => l.start), e = L.map((l) => l.end);
  const winStart = (i) => (i === 0 ? 0 : e[i - 1] + (s[i] - e[i - 1]) * GAP_SPLIT);
  const winEnd = (i) => (i === L.length - 1 ? D : winStart(i + 1));
  const wordTime = (i, word) => {
    const text = L[i].text.replace(/\*/g, '');
    const at = text.toLowerCase().indexOf(word.toLowerCase());
    if (at < 0) throw new Error(`${json.id}: word "${word}" not in line ${i + 1}`);
    return s[i] + (e[i] - s[i]) * (at / text.length);
  };
  // resolve a spec relative to a window [a, b] of line i
  const resolver = (i, a, b) => (spec) => {
    if (spec === undefined || spec === null) return a;
    if (typeof spec === 'number') return a + spec;
    const m = /^(@[^+\-]+|end|start|\d+(?:\.\d+)?%)([+-]\d+(?:\.\d+)?)?$/.exec(String(spec).trim());
    if (!m) throw new Error(`${json.id}: bad time "${spec}"`);
    const off = m[2] ? Number(m[2]) : 0;
    if (m[1] === 'end') return b + off;
    if (m[1] === 'start') return a + off;
    if (m[1].endsWith('%')) return a + ((b - a) * Number(m[1].slice(0, -1))) / 100 + off;
    return wordTime(i, m[1].slice(1)) + off;
  };

  // flatten into shots with absolute windows
  const shots = [];
  def.scenes.forEach((sc, i) => {
    const list = Array.isArray(sc) ? sc : [sc];
    const a = winStart(i), b = winEnd(i);
    const lineR = resolver(i, a, b);
    const starts = list.map((sh, k) => (k === 0 ? a : lineR(sh.from)));
    list.forEach((sh, k) => {
      const t0 = starts[k], t1 = k + 1 < list.length ? starts[k + 1] : b;
      shots.push({ ...sh, line: i, t0, t1, T: resolver(i, t0, t1) });
    });
  });

  // ---- soundtrack cues
  const music = [];
  const sfx = [];
  const flashes = []; // [t, slot]
  let prevMusic = null;
  shots.forEach((sh, k) => {
    const mood = sh.music ?? prevMusic ?? 'hope';
    if (music.length && music[music.length - 1][2] === mood) music[music.length - 1][1] = sh.t1;
    else music.push([sh.t0, sh.t1, mood]);
    prevMusic = mood;
    if (k > 0 && !sh.noWhoosh) sfx.push([sh.t0 - 0.12, 'whoosh', 0.18]);
    for (const [spec, name, gain] of sh.sfx || []) sfx.push([sh.T(spec), name, gain ?? 0.5]);
    for (const f of sh.fx || []) {
      const at = sh.T(f.at);
      if (f.type === 'confetti') { sfx.push([at, 'chime', 0.45]); sfx.push([at, 'cheer', 0.25]); }
      if (f.type === 'burst') sfx.push([at, 'chime', 0.4]);
      if (f.type === 'impact') sfx.push([at, 'boom', f.gain ?? 0.6]);
      if (f.type === 'lightning') sfx.push([at, 'thunder', 0.5]);
      if (f.type === 'flashes') {
        let r = (k + 1) * 7919;
        const rnd = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
        const t1 = f.to !== undefined ? sh.T(f.to) : sh.t1;
        for (let t = at; t < t1; t += 0.05 + rnd() * (f.rate ? 0.25 / f.rate : 0.25)) {
          const slot = Math.floor(rnd() * 40);
          flashes.push([+t.toFixed(3), slot]);
          sfx.push([t, 'shutter', 0.2]);
        }
      }
    }
  });

  const times = Object.fromEntries(shots.map((sh, k) => [`shot${k}`, +sh.t0.toFixed(3)]));
  return {
    id: json.id,
    bio: true,
    duration: D,
    looks: def.looks || {},
    grade: def.grade || null,
    shots,
    flashes,
    times,
    audio: { music, sfx: sfx.filter(([t]) => t >= 0 && t < D).map(([t, n, g]) => [+t.toFixed(3), n, g]), key: def.key || 'A' },
    // fields main.js expects from any choreography
    fx: { flash: [-2, -1], burst: -1, land: [-1] },
  };
}
