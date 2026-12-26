import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import timeline from '../data/ep15_timeline.json';
import { LAB, PAPER } from '../vibe/tokens';
import { SubtitleCue } from '../vibe/Primitives';
import {
  Ep15SceneProps,
  Scene01Hook,
  Scene02IncExc,
  Scene03LeftComp,
} from './ScenesPart1';
import {
  Scene04SetElem,
  Scene05SetAlg,
  Scene06Quiz,
} from './ScenesPart2';

type SceneEntry = (typeof timeline.scenes)[number];

const SCENE_MAP: Record<string, React.FC<Ep15SceneProps>> = {
  s01_hook: Scene01Hook,
  s02_inc_exc: Scene02IncExc,
  s03_left_comp: Scene03LeftComp,
  s04_set_elem: Scene04SetElem,
  s05_set_alg: Scene05SetAlg,
  s06_quiz: Scene06Quiz,
};

const SceneWrapper: React.FC<{ scene: SceneEntry }> = ({ scene }) => {
  const localFrame = useCurrentFrame();
  const Comp = SCENE_MAP[scene.id];
  if (!Comp) return null;
  return (
    <Comp
      frame={localFrame}
      durationFrames={scene.durationFrames}
      subtitles={scene.subtitles as SubtitleCue[]}
    />
  );
};

// Frozen visual hold starts at s06_quiz local f=600 -> global 5880 + 600 = 6480 (60 frozen frames: 6480..6539)
const FINAL_HOLD_GLOBAL_FRAME = 5880 + 600;

export const LisanEp15Composition: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const heldFrame = Math.min(globalFrame, FINAL_HOLD_GLOBAL_FRAME);
  const progress = Math.min(1, heldFrame / FINAL_HOLD_GLOBAL_FRAME);

  const inLab =
    (globalFrame >= 550 && globalFrame < 2040) ||
    (globalFrame >= 3630 && globalFrame < 4800);

  return (
    <AbsoluteFill style={{ backgroundColor: inLab ? LAB.bg : PAPER.bg }}>
      <Audio src={staticFile('audio/ep15_soundtrack.mp3')} />

      {timeline.scenes.map((sc) => (
        <Sequence
          key={sc.id}
          from={sc.startFrame}
          durationInFrames={sc.durationFrames}
          name={sc.id}
        >
          <SceneWrapper scene={sc} />
        </Sequence>
      ))}

      {/* Whisper-thin top progress hairline locked at final hold */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 3.5,
          backgroundColor: inLab ? 'rgba(243,239,231,0.08)' : 'rgba(23,23,23,0.06)',
          pointerEvents: 'none',
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: `${(progress * 100).toFixed(3)}%`,
            height: '100%',
            backgroundColor: inLab ? LAB.accent : PAPER.accent,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
