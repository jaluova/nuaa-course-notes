import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep19_timeline.json';
import { LisanEp19Composition } from './Ep19Composition';

export const Ep19Root: React.FC = () => {
  return (
    <Composition
      id="LisanEp19"
      component={LisanEp19Composition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
