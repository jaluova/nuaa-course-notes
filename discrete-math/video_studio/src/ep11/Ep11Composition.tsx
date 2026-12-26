import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import timeline from '../data/ep11_timeline.json';
import { LAB, PAPER } from '../vibe/tokens';
import { SubtitleCue } from '../vibe/Primitives';
import {
  Ep11SceneProps,
  Scene01Hook,
  Scene02OrderKey,
  Scene03IneqProof,
} from './ScenesPart1';
import {
  Scene04IsoCube,
  Scene05SubBool,
  Scene06Quiz,
} from './ScenesPart2';

type SceneEntry = (typeof timeline.scenes)[number];

const SCENE_MAP: Record<string, React.FC<Ep11SceneProps>> = {
  s01_hook: Scene01Hook,
  s02_order_key: Scene02OrderKey,
  s03_ineq_proof: Scene03IneqProof,
  s04_iso_cube: Scene04IsoCube,
  s05_sub_bool: Scene05SubBool,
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

// Frozen visual hold starts at s06_quiz local f=580 -> global 6510 + 580 = 7090 (60 frozen frames: 7090..7149)
const FINAL_HOLD_GLOBAL_FRAME = 6510 + 580;

export const LisanEp11Composition: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const heldFrame = Math.min(globalFrame, FINAL_HOLD_GLOBAL_FRAME);
  const progress = Math.min(1, heldFrame / FINAL_HOLD_GLOBAL_FRAME);

  const inLab =
    (globalFrame >= 650 && globalFrame < 1980) ||
    (globalFrame >= 3670 && globalFrame < 5430);

  return (
    <AbsoluteFill style={{ backgroundColor: inLab ? LAB.bg : PAPER.bg }}>
      <Audio src={staticFile('audio/ep11_soundtrack.mp3')} />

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
