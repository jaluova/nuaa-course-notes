import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep17_timeline.json';
import { LisanEp17Composition } from './Ep17Composition';

export const Ep17Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp17"
      component={LisanEp17Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
