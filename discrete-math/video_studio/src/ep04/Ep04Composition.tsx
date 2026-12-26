import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import timeline from '../data/ep04_timeline.json';
import { LAB, PAPER } from '../vibe/tokens';
import { SubtitleCue } from '../vibe/Primitives';
import {
  Ep04SceneProps,
  Scene01Hook,
  Scene02Closures,
  Scene03ClosurePitfall,
} from './ScenesPart1';
import {
  Scene04HasseDraw,
  Scene05EightElements,
  Scene06Recap,
  Scene07Quiz,
} from './ScenesPart2';

type SceneEntry = (typeof timeline.scenes)[number];

const SCENE_MAP: Record<string, React.FC<Ep04SceneProps>> = {
  s01_hook: Scene01Hook,
  s02_closures: Scene02Closures,
  s03_closure_pitfall: Scene03ClosurePitfall,
  s04_hasse_draw: Scene04HasseDraw,
  s05_eight_elements: Scene05EightElements,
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

// Frozen visual hold starts at s07_quiz local f=544 -> global 6390 + 544 = 6934 (56 frozen frames: 6934..6989)
const FINAL_HOLD_GLOBAL_FRAME = 6390 + 544;

export const LisanEp04Composition: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const heldFrame = Math.min(globalFrame, FINAL_HOLD_GLOBAL_FRAME);
  const progress = Math.min(1, heldFrame / FINAL_HOLD_GLOBAL_FRAME);

  const inLab =
    (globalFrame >= 530 && globalFrame < 1850) ||
    (globalFrame >= 4080 && globalFrame < 5800);

  return (
    <AbsoluteFill style={{ backgroundColor: inLab ? LAB.bg : PAPER.bg }}>
      <Audio src={staticFile('audio/ep04_soundtrack.mp3')} />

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
