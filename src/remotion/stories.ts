// Story scripts for the shorts. Each story = one video.
//
//   title    the hook at the top of the screen, shown the whole time
//   video    the clean 3D render (no text) in public/, made by scripts/render-clean.sh
//   beats    the story, told in caption beats. Times are in seconds.
//            Words pop in one by one across the beat; the word being "said" is highlighted.
//            Put a * before a word to make it a punch word (bigger, accent colour).
//
// Writing rules for these captions (what works on Shorts):
//   - 2 to 5 words per beat, so each beat can be read in well under a second.
//   - A beat changes when the picture changes (spin, landing, new move).
//   - Build to a payoff: setup -> twist -> escalation -> punchline.

import moonwalkStory from '../stories/moonwalk-story.json';
import mjLife from '../stories/mj-life.json';

export type Beat = { start: number; end: number; text: string; spread?: boolean };
export type VoiceLine = { n: number; text: string; start: number; end: number; year?: string };
export type Story = {
  id: string;
  title: [string, string]; // line 1 (white), line 2 (yellow)
  video: string;
  seconds: number;
  beats: Beat[];
  // Narrated stories: one voice file per line at public/media/vo/<id>/<n>.<ext>
  voice?: { lines: VoiceLine[]; ext: string } | null;
  // Biography stories: a year badge shown while each dated line is spoken.
  years?: { year: string; start: number; end: number }[];
};

type NarratedJson = {
  id: string; title: string[]; duration: number; lines: VoiceLine[];
  voiceFiles?: boolean; voiceExt?: string;
};

// Turn narration lines into caption beats of at most 4 words, breaking at pauses,
// timed by how much of the line each chunk takes to say (estimated from characters).
export function beatsFromLines(lines: VoiceLine[], maxWords = 4): Beat[] {
  const beats: Beat[] = [];
  for (const line of lines) {
    const words = line.text.split(/\s+/).filter(Boolean);
    const chunks: string[][] = [];
    let cur: string[] = [];
    for (const w of words) {
      cur.push(w);
      if (cur.length >= maxWords || /[.,!?…]$|\.\.\.$/.test(w)) { chunks.push(cur); cur = []; }
    }
    if (cur.length) chunks.push(cur);
    const weight = (c: string[]) => c.join(' ').replace(/\*/g, '').length + 2;
    const total = chunks.reduce((a, c) => a + weight(c), 0);
    let t = line.start;
    for (const c of chunks) {
      const d = ((line.end - line.start) * weight(c)) / total;
      beats.push({ start: t, end: t + d, text: c.join(' '), spread: true });
      t += d;
    }
  }
  return beats;
}

function narrated(j: NarratedJson, video: string): Story {
  return {
    id: j.id,
    title: [j.title[0], j.title[1]],
    video,
    seconds: j.duration,
    beats: beatsFromLines(j.lines),
    voice: j.voiceFiles ? { lines: j.lines, ext: j.voiceExt || 'mp3' } : null,
    years: j.lines.filter((l) => l.year).map((l) => ({ year: l.year!, start: l.start - 0.1, end: l.end + 0.3 })),
  };
}

export const STORIES: Story[] = [
  // Narrated story: script + timing live in src/stories/moonwalk-story.json (shared with the 3D scene).
  narrated(moonwalkStory as NarratedJson, 'media/moonwalk-story-clean.mp4'),
  // Biography: the life of Michael Jackson, told with blocky avatars (src/stories/mj-life.json).
  narrated(mjLife as NarratedJson, 'media/mj-life-clean.mp4'),
  {
    id: 'moonwalk',
    title: ['What if you were', 'Michael Jackson?'],
    video: 'media/moonwalk-clean.mp4',
    seconds: 4,
    // Story: a nobody at the talent show gets chosen by the glove, then takes over the stage.
    beats: [
      { start: 0.0, end: 0.55, text: 'Just a *noob...' },              // standing there, default avatar
      { start: 0.55, end: 1.25, text: 'then the *glove chose me' },     // spin, sparkle burst, outfit change, landing
      { start: 1.3, end: 2.1, text: 'floor lights up?' },              // moonwalk starts, tiles glow
      { start: 2.1, end: 2.9, text: 'gravity? *optional' },            // the glide backwards
      { start: 2.95, end: 3.45, text: 'one more spin...' },            // the spin
      { start: 3.45, end: 4.0, text: '*LEGEND' },                      // toe-stand finish
    ],
  },
];
