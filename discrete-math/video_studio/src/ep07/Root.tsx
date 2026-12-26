import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep07_timeline.json';
import { LisanEp07Composition } from './Ep07Composition';

export const Ep07Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp07"
      component={LisanEp07Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
