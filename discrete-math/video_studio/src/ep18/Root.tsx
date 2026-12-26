import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep18_timeline.json';
import { LisanEp18Composition } from './Ep18Composition';

export const Ep18Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp18"
      component={LisanEp18Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
