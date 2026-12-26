import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep15_timeline.json';
import { LisanEp15Composition } from './Ep15Composition';

export const Ep15Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp15"
      component={LisanEp15Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
