import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep06_timeline.json';
import { LisanEp06Composition } from './Ep06Composition';

export const Ep06Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp06"
      component={LisanEp06Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
