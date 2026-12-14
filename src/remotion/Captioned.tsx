import React from 'react';
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import type { Beat, Story } from './stories';

// ---------------------------------------------------------------- font
const FONT = 'Luckiest Guy';
const fontHandle = delayRender('Loading caption font');
new FontFace(FONT, `url(${staticFile('fonts/LuckiestGuy.woff2')}) format('woff2')`)
  .load()
  .then((f) => { document.fonts.add(f); continueRender(fontHandle); })
  .catch((e) => { console.error(e); continueRender(fontHandle); });

const YELLOW = '#ffd23f';
const PINK = '#ff4fb8';
const outline = (px: number): React.CSSProperties => ({
  WebkitTextStroke: `${px}px #000`,
  paintOrder: 'stroke fill',
  textShadow: `0 ${px * 0.8}px 0 #000, 0 0 ${px * 3}px rgba(0,0,0,.35)`,
});

// ---------------------------------------------------------------- title (hook)
const Title: React.FC<{ lines: [string, string] }> = ({ lines }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 9, stiffness: 180 }, from: 0.82, to: 1 });
  return (
    <div style={{ position: 'absolute', top: 96, width: '100%', textAlign: 'center', fontFamily: FONT, transform: `scale(${pop})` }}>
      <div style={{ fontSize: 84, lineHeight: 1.05, color: '#fff', ...outline(11) }}>{lines[0]}</div>
      <div style={{ fontSize: 104, lineHeight: 1.05, color: YELLOW, ...outline(13) }}>{lines[1]}</div>
    </div>
  );
};

// ---------------------------------------------------------------- story captions
type Word = { text: string; punch: boolean; at: number };

function words(beat: Beat): Word[] {
  const parts = beat.text.split(/\s+/).filter(Boolean);
  if (beat.spread) {
    // Narrated: each word appears when it is (roughly) said, by its share of the characters.
    const len = (p: string) => p.replace(/\*/g, '').length + 1;
    const total = parts.reduce((a, p) => a + len(p), 0);
    let acc = 0;
    return parts.map((p) => {
      const at = beat.start + ((beat.end - beat.start) * acc) / total;
      acc += len(p);
      return { text: p.replace(/^\*/, ''), punch: p.startsWith('*'), at };
    });
  }
  // Words appear across the first 70% of the beat, so the last word is on screen a while.
  const span = (beat.end - beat.start) * 0.7;
  return parts.map((p, i) => ({
    text: p.replace(/^\*/, ''),
    punch: p.startsWith('*'),
    at: beat.start + (parts.length > 1 ? (i * span) / (parts.length - 1) : 0),
  }));
}

const BeatCaption: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const list = words(beat);
  const current = list.reduce((c, w, i) => (t >= w.at ? i : c), 0);
  // Whole caption: quick pop in, quick fade out.
  const out = interpolate(t, [beat.end - 0.06, beat.end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tilt = (Math.round(beat.start * 10) % 2 ? 1 : -1) * 2; // alternate a slight tilt per beat
  return (
    <div style={{
      position: 'absolute', left: 50, right: 50, top: 1430, display: 'flex', flexWrap: 'wrap',
      justifyContent: 'center', alignItems: 'baseline', gap: '0 34px', fontFamily: FONT, opacity: out,
      transform: `rotate(${tilt}deg)`,
    }}>
      {list.map((w, i) => {
        // Every word of the beat is laid out from the start (so nothing shifts); unsaid words are invisible.
        const said = t >= w.at;
        const s = said ? spring({ frame: frame - Math.round(w.at * fps), fps, config: { damping: 14, stiffness: 320 }, from: 0.6, to: 1 }) : 0.6;
        const active = i === current;
        const size = w.punch ? 132 : 96;
        return (
          <span key={i} style={{
            display: 'inline-block', fontSize: size, lineHeight: 1.1, textTransform: 'uppercase',
            color: w.punch ? (active ? YELLOW : PINK) : active ? YELLOW : '#fff',
            opacity: said ? 1 : 0, transformOrigin: '50% 80%',
            transform: `scale(${Math.min(s, 1.04)})`, ...outline(w.punch ? 15 : 12),
          }}>{w.text}</span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- year badge (biography stories)
const YearBadge: React.FC<{ year: string; start: number }> = ({ year, start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - Math.round(start * fps), fps, config: { damping: 11, stiffness: 260 }, from: 0, to: 1 });
  return (
    <div style={{ position: 'absolute', top: 360, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        fontFamily: FONT, fontSize: 76, lineHeight: 1, padding: '18px 34px 8px', color: '#111', background: YELLOW,
        borderRadius: 22, border: '7px solid #000', boxShadow: '0 8px 0 #000', transform: `scale(${pop}) rotate(-3deg)`,
      }}>{year}</div>
    </div>
  );
};

// ---------------------------------------------------------------- the composition
export const Captioned: React.FC<{ story: Story }> = ({ story }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = story.beats.find((b) => t >= b.start && t < b.end);
  const yearLine = (story.years ?? []).find((y) => t >= y.start && t < y.end);
  // Duck the music under the voice: 35% while a line is spoken, with 0.15 s ramps.
  const lines = story.voice?.lines ?? [];
  const musicVolume = (f: number) => {
    const ft = f / fps;
    let v = 1;
    for (const l of lines) {
      const k = Math.min(
        interpolate(ft, [l.start - 0.15, l.start], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) +
        interpolate(ft, [l.end, l.end + 0.15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), 1);
      v = Math.min(v, 0.35 + 0.65 * k);
    }
    return v;
  };
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <OffthreadVideo src={staticFile(story.video)} volume={musicVolume} />
      {story.voice?.lines.map((l) => (
        <Sequence key={l.n} from={Math.round(l.start * fps)} durationInFrames={Math.ceil((l.end - l.start + 0.5) * fps)}>
          <Audio src={staticFile(`media/vo/${story.id}/${l.n}.${story.voice!.ext}`)} />
        </Sequence>
      ))}
      {/* soft dark band behind the story captions keeps them readable over bright lights */}
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,.35) 0%, transparent 22%, transparent 64%, rgba(0,0,0,.42) 77%, transparent 92%)' }} />
      <Title lines={story.title} />
      {yearLine && <YearBadge key={yearLine.year} year={yearLine.year} start={yearLine.start} />}
      {beat && <BeatCaption key={beat.start} beat={beat} />}
    </AbsoluteFill>
  );
};
