import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep14_timeline.json';
import { LisanEp14Composition } from './Ep14Composition';

export const Ep14Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp14"
      component={LisanEp14Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
