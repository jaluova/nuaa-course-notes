import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep02_timeline.json';
import { LisanEp02Composition } from './Ep02Composition';

export const Ep02Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp02"
      component={LisanEp02Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
