import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep16_timeline.json';
import { LisanEp16Composition } from './Ep16Composition';

export const Ep16Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp16"
      component={LisanEp16Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
