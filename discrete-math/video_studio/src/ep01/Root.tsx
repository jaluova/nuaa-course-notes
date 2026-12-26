import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep01_timeline.json';
import { LisanEp01Composition } from './Ep01Composition';

export const Ep01Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp01"
      component={LisanEp01Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
