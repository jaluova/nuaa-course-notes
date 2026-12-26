import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep03_timeline.json';
import { LisanEp03Composition } from './Ep03Composition';

export const Ep03Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp03"
      component={LisanEp03Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
