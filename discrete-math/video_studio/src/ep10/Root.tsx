import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep10_timeline.json';
import { LisanEp10Composition } from './Ep10Composition';

export const Ep10Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp10"
      component={LisanEp10Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
