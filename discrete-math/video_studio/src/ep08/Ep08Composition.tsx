import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import timeline from '../data/ep08_timeline.json';
import { LAB, PAPER } from '../vibe/tokens';
import { SubtitleCue } from '../vibe/Primitives';
import {
  Ep08SceneProps,
  Scene01Hook,
  Scene02Homog,
  Scene03NonhomogHanoi,
} from './ScenesPart1';
import {
  Scene04Collision,
  Scene05FinishVerify,
  Scene06Recap,
  Scene07Quiz,
} from './ScenesPart2';

type SceneEntry = (typeof timeline.scenes)[number];

const SCENE_MAP: Record<string, React.FC<Ep08SceneProps>> = {
  s01_hook: Scene01Hook,
  s02_homog: Scene02Homog,
  s03_nonhomog_hanoi: Scene03NonhomogHanoi,
  s04_collision: Scene04Collision,
  s05_finish_verify: Scene05FinishVerify,
  s06_recap: Scene06Recap,
  s07_quiz: Scene07Quiz,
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

// Frozen visual hold starts at s07_quiz local f=424 -> global 6540 + 424 = 6964 (56 frozen frames: 6964..7019)
const FINAL_HOLD_GLOBAL_FRAME = 6540 + 424;

export const LisanEp08Composition: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const heldFrame = Math.min(globalFrame, FINAL_HOLD_GLOBAL_FRAME);
  const progress = Math.min(1, heldFrame / FINAL_HOLD_GLOBAL_FRAME);

  // Obsidian Lab scenes: s02_homog (510..1920) and s04_collision (3460..4770)
  const inLab =
    (globalFrame >= 510 && globalFrame < 1920) ||
    (globalFrame >= 3460 && globalFrame < 4770);

  return (
    <AbsoluteFill style={{ backgroundColor: inLab ? LAB.bg : PAPER.bg }}>
      <Audio src={staticFile('audio/ep08_soundtrack.mp3')} />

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
