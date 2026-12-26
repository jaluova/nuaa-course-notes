import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep09_timeline.json';
import { LisanEp09Composition } from './Ep09Composition';

export const Ep09Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp09"
      component={LisanEp09Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
