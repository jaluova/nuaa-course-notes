import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep04_timeline.json';
import { LisanEp04Composition } from './Ep04Composition';

export const Ep04Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp04"
      component={LisanEp04Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
