import React from 'react';
import { Composition } from 'remotion';
import { Promo } from './Video';
import { FPS, H, TOTAL, W } from './plan';
import { Narrated } from './narrated/Narrated';
import { DURATION } from './narrated/blocks';

export const Root: React.FC = () => (
  <>
    <Composition id="PlatformPromo" component={Promo} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Narrated" component={Narrated} durationInFrames={DURATION} fps={30} width={1920} height={1080} />
  </>
);
