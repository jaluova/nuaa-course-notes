import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep05_timeline.json';
import { LisanEp05Composition } from './Ep05Composition';

export const Ep05Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp05"
      component={LisanEp05Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
