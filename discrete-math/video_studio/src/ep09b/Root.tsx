import React from 'react';
import { Composition } from 'remotion';
import timeline from '../data/ep09b_timeline.json';
import { LisanEp09bComposition } from './Ep09bComposition';

export const Ep09bRoot: React.FC = () => {
  return (
    <Composition
      id="LisanEp09b"
      component={LisanEp09bComposition}
      durationInFrames={timeline.totalFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
