import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Captioned } from './Captioned';
import { STORIES } from './stories';

const FPS = 30;

// One composition per story: render with `npx remotion render src/remotion/index.tsx <id> out.mp4`
const Root: React.FC = () => (
  <>
    {STORIES.map((story) => (
      <Composition
        key={story.id}
        id={story.id}
        component={Captioned}
        durationInFrames={Math.round(story.seconds * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ story }}
      />
    ))}
  </>
);

registerRoot(Root);
