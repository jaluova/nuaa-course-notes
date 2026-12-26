import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep12_timeline.json';
import { LisanEp12Composition } from './Ep12Composition';

export const Ep12Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp12"
      component={LisanEp12Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
