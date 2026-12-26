import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep20_timeline.json';
import { LisanEp20Composition } from './Ep20Composition';

export const Ep20Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp20"
      component={LisanEp20Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
