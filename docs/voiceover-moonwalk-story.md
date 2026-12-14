# Voiceover sheet: "What if you were Michael Jackson?" (story version)

Generate one audio file per line with Higgsfield and save them as
`public/media/vo/moonwalk-story/1.mp3` … `6.mp3` (or all `.wav`). Voice only: no music or effects.

**Voice:** young, upbeat narrator with YouTube Shorts storytelling energy. Same voice for every line.

| File | Line | Delivery |
|---|---|---|
| 1.mp3 | You're just a noob at a talent show... and nobody's clapping. | Deadpan, a little sad; small pause at "..." |
| 2.mp3 | Then a glove falls out of the sky. | Sudden, amazed |
| 3.mp3 | You put it on... and everything changes. | Slow, then explosive on "everything changes" |
| 4.mp3 | Your feet start gliding backwards. You don't even know how. | Fast, excited, a bit confused |
| 5.mp3 | The whole server loses it. | Hype |
| 6.mp3 | Welcome to legend status. | Confident, almost whispered on "legend" |

Then:

```bash
node scripts/sync-vo.mjs moonwalk-story            # fit the timing to the real voice
bash scripts/render-story.sh moonwalk-story         # re-render the 3D video to the new timing
npm run captions -- moonwalk-story public/media/moonwalk-story.mp4
```
