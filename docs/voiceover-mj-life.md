# Voiceover sheet: "The life of Michael Jackson" (about 50 s)

Generate one audio file per line with Higgsfield and save them as
`public/media/vo/mj-life/1.mp3` … `11.mp3` (or all `.wav`). Voice only: no music or effects.
Use the **same voice for every line**.

**Voice:** a warm storytelling narrator (documentary meets YouTube Shorts). A Higgsfield preset voice:
**do not clone or imitate Michael Jackson's voice.**

**Higgsfield models that do this** (seen in the Higgsfield model list): `text2speech_v2` (engines: elevenlabs,
minimax, seed_speech, vibe_voice, cozy_voice; preset voices), `elevenlabs_v4` / `elevenlabs_v4_turbo`
(one dialogue turn per line), `qwen_audio_tts` (has a free-text `instruction` for delivery).
Generating needs the **full** Higgsfield connector (https://higgsfield.ai/mcp?tab=claude); the read-only one can't.

| File | Year badge | Line | Delivery |
|---|---|---|---|
| 1.mp3 | 1958 | Gary, Indiana, 1958. Michael is born, the eighth of ten kids. | Light, nostalgic, "once upon a time" |
| 2.mp3 | 1964 | By age six, he's singing with his brothers. | Warm, a smile in the voice |
| 3.mp3 | 1969 | The Jackson 5 sign to Motown... and their first four singles hit number one. | Building; punch "number one" |
| 4.mp3 | 1982 | Then he goes solo. Thriller becomes the best-selling album of all time. | Beat after "solo"; big on "Thriller" |
| 5.mp3 | 1983 | He glides backwards on TV... the moonwalk. The world goes crazy. | Awe on "the moonwalk", then hype |
| 6.mp3 | | The King of Pop sells out stadiums around the planet. | Peak energy |
| 7.mp3 | 2005 | But fame gets heavy. Cameras everywhere. Rumors. A trial... and the jury finds him not guilty. | Slower and heavier; clipped "Cameras everywhere. Rumors."; relief on "not guilty" |
| 8.mp3 | 2009 | He's rehearsing a huge comeback: fifty shows in London. | Hopeful |
| 9.mp3 | | Weeks before opening night, his heart stops. He was fifty. | Quiet and gentle; a breath before "his heart stops". No drama, just respect |
| 10.mp3 | | But the music never stopped... and somewhere, a kid is still learning to moonwalk. | Soft, then a warm smile on "moonwalk" |
| 11.mp3 | | So... what would YOU do if you found the glove? | A direct, playful question to the viewer, smiling; lean on "YOU" |

Then:

```bash
node scripts/sync-vo.mjs mj-life            # fit the timing to the real voice (the animation follows)
bash scripts/render-story.sh mj-life         # re-render the 3D video + soundtrack to the new timing
npm run captions -- mj-life public/media/mj-life.mp4
```

## Facts used (checked)

- Born 29 August 1958 in Gary, Indiana; the eighth of ten children.
- Joined his brothers' group in 1964 (age 5–6), sharing lead vocals.
- The Jackson 5 signed with Motown in 1969; their first four singles ("I Want You Back", "ABC",
  "The Love You Save", "I'll Be There") all reached No. 1 on the Billboard Hot 100.
- *Thriller* (1982) is widely cited as the best-selling album of all time.
- The moonwalk made him famous worldwide on the *Motown 25* TV special (taped March, aired May 1983).
- Called the "King of Pop"; stadium world tours (Bad, Dangerous, HIStory).
- 2005: tried on child-abuse charges and acquitted on all counts by a jury (13 June 2005). The script
  says only "a trial ... not guilty", to stay factual without detail unsuited to a short.
- 2009: rehearsing *This Is It*, 50 concerts at the O2 Arena in London.
- Died 25 June 2009 in Los Angeles, aged 50, of cardiac arrest (acute propofol intoxication), less
  than three weeks before the first show (planned for 13 July 2009).
