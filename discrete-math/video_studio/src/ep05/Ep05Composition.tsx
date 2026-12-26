import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import timeline from '../data/ep05_timeline.json';
import { LAB, PAPER } from '../vibe/tokens';
import { SubtitleCue } from '../vibe/Primitives';
import {
  Ep05SceneProps,
  Scene01Hook,
  Scene02Handshake,
  Scene03MatrixAl,
} from './ScenesPart1';
import {
  Scene04Dijkstra,
  Scene05Pitfall,
  Scene06Recap,
  Scene07Quiz,
} from './ScenesPart2';

type SceneEntry = (typeof timeline.scenes)[number];

const SCENE_MAP: Record<string, React.FC<Ep05SceneProps>> = {
  s01_hook: Scene01Hook,
  s02_handshake: Scene02Handshake,
  s03_matrix_al: Scene03MatrixAl,
  s04_dijkstra: Scene04Dijkstra,
  s05_pitfall: Scene05Pitfall,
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

// Frozen visual hold starts at s07_quiz local f=552 -> global 6620 + 552 = 7172 (58 frozen frames >= 40f)
const FINAL_HOLD_GLOBAL_FRAME = 6620 + 552;

export const LisanEp05Composition: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const heldFrame = Math.min(globalFrame, FINAL_HOLD_GLOBAL_FRAME);
  const progress = Math.min(1, heldFrame / FINAL_HOLD_GLOBAL_FRAME);

  // Obsidian Lab scenes: s02_handshake (550..1970) and s04_dijkstra (3360..5330)
  const inLab =
    (globalFrame >= 550 && globalFrame < 1970) ||
    (globalFrame >= 3360 && globalFrame < 5330);

  return (
    <AbsoluteFill style={{ backgroundColor: inLab ? LAB.bg : PAPER.bg }}>
      <Audio src={staticFile('audio/ep05_soundtrack.mp3')} />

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
