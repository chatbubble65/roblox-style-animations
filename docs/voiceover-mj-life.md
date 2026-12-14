# Voiceover sheet: "The life of Michael Jackson" (about 52 s)

Generated with **ElevenLabs** (Claude's ElevenLabs connector, `creative_generate_speech`), model `eleven_v4`,
library voice **"Liam – Friendly US Storyteller"** (`VWoZS7XxvCTNUPpiPuUJ`), one take per line.
Saved as `public/media/vo/mj-life/raw/1.wav` … `11.wav` (converted from the mp3s), then tidied with
`tidy_vo.py public/media/vo/mj-life 0.3 1.18`. Voice only: no music or effects. Same voice for every line.

**Do not clone or imitate Michael Jackson's voice**: a stock narrator voice only.

The bracketed tags are `eleven_v4` delivery directions; they are sent to ElevenLabs but are not spoken and
are not part of the caption text in `src/stories/mj-life.json`.

| File | Year badge | Prompt sent to ElevenLabs |
|---|---|---|
| 1 | 1958 | [excited] This kid becomes the biggest star on Earth. [storytelling] Gary, Indiana, 1958... the eighth of ten kids. |
| 2 | 1964 | [upbeat] By age six, he's already singing lead with his brothers. |
| 3 | 1969 | [upbeat] The Jackson 5 sign to Motown... and their first four singles? [excited] All number one. |
| 4 | 1982 | Then he goes solo. And Thriller? [excited] The best-selling album of all time. |
| 5 | 1983 | Live on TV, he glides backwards... [amazed] the moonwalk. [excited] The world loses its mind. |
| 6 | | [proudly] The King of Pop. Sold-out stadiums all over the world. |
| 7 | 2005 | [serious] But fame gets heavy. Cameras everywhere. Rumors. A trial... and the verdict? Not guilty. |
| 8 | 2009 | [hopeful] Now he's rehearsing a massive comeback: fifty shows in London. |
| 9 | | [softly] Weeks before opening night... his heart stops. He was just fifty. |
| 10 | | [warmly] But the music never stopped. And somewhere, right now, a kid is still learning to moonwalk. |
| 11 | | [playfully] So... what would YOU do if you found the glove? [excited] Tell me in the comments! |

Line 1 opens with a hook and line 11 ends on a call to comment. The choreography keys off words in the
lines ("number one", "Thriller", "not guilty", "heart", "somewhere", "still", "moonwalk"), so keep those
words if the script changes.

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
