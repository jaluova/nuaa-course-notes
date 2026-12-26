import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep21_timeline.json';
import { LisanEp21Composition } from './Ep21Composition';

export const Ep21Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp21"
      component={LisanEp21Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
