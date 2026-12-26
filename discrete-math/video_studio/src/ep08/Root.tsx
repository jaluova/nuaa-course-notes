import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep08_timeline.json';
import { LisanEp08Composition } from './Ep08Composition';

export const Ep08Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp08"
      component={LisanEp08Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
