import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep11_timeline.json';
import { LisanEp11Composition } from './Ep11Composition';

export const Ep11Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp11"
      component={LisanEp11Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
