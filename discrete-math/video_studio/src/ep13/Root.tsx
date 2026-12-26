import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep13_timeline.json';
import { LisanEp13Composition } from './Ep13Composition';

export const Ep13Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp13"
      component={LisanEp13Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
