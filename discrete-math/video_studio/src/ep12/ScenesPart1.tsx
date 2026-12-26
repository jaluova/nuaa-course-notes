import React from 'react';
import { staticFile } from 'remotion';
import {
  CANVAS,
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  LAB,
  PAPER,
} from '../vibe/tokens';
import {
  CameraKeyframe,
  anticipatePop,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandCross,
  HandStrike,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  Bipartite4x4Graph,
  BipartiteEdgeSpec,
  BipartiteNodeSpec,
  CORE_4X4_EDGES,
  TwoColorMiniGraph,
} from './BipartitePrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep12SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK (Warm Paper, 0..590f): Why greedy matching gets stuck
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep12SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 140, scale: 1.02, x: 0, y: 0, rx: 1.6, ry: 0.8, rz: 0 },
    { f: 340, scale: 1.03, x: -4, y: -6, rx: 1.8, ry: -1.0, rz: 0 },
    { f: 560, scale: 1.01, x: 0, y: 0, rx: 1.0, ry: 0, rz: 0 },
  ];

  const flipped = frame >= 435;
  const countPop = anticipatePop(frame, 515, 16, {
    alreadyVisible: true,
    dipScale: 0.92,
    overshootScale: 1.12,
    crouchY: 3,
  });

  const edges: BipartiteEdgeSpec[] = CORE_4X4_EDGES.map((e) => {
    const base: BipartiteEdgeSpec = {
      ...e,
      drawStartF: e.inM ? 28 : 50,
    };
    if (e.id === 'x1-y1') {
      base.matchStartF = 84;
      base.pathStep = { from: 'y1', to: 'x1', startF: 374, durF: 18, hideAfterF: 432, stepNum: 2, isReturnM: true };
      base.flip = { startF: 435, durF: 26, toMatched: false };
    } else if (e.id === 'x2-y2') {
      base.matchStartF = 116;
    } else if (e.id === 'x3-y3') {
      base.matchStartF = 148;
      base.pathStep = { from: 'y3', to: 'x3', startF: 398, durF: 18, hideAfterF: 432, stepNum: 4, isReturnM: true };
      base.flip = { startF: 435, durF: 26, toMatched: false };
    } else if (e.id === 'x4-y1') {
      base.pathStep = { from: 'x4', to: 'y1', startF: 360, durF: 18, hideAfterF: 432, stepNum: 1, isReturnM: false };
      base.flip = { startF: 435, durF: 26, toMatched: true };
    } else if (e.id === 'x1-y3') {
      base.pathStep = { from: 'x1', to: 'y3', startF: 386, durF: 18, hideAfterF: 432, stepNum: 3, isReturnM: false };
      base.flip = { startF: 435, durF: 26, toMatched: true };
    } else if (e.id === 'x3-y4') {
      base.pathStep = { from: 'x3', to: 'y4', startF: 410, durF: 18, hideAfterF: 432, stepNum: 5, isReturnM: false };
      base.flip = { startF: 435, durF: 26, toMatched: true };
    } else {
      base.dimAfterF = 358;
    }
    return base;
  });

  const nodes: BipartiteNodeSpec[] = [
    { id: 'x1', labelTex: 'x_1' },
    { id: 'x2', labelTex: 'x_2' },
    { id: 'x3', labelTex: 'x_3' },
    {
      id: 'x4',
      labelTex: 'x_4',
      ovalStartF: frame < 440 ? 192 : undefined,
      accentAfterF: 185,
      sideNote: flipped ? '换岗成功 ✓' : '只胜任 y₁ (已占)',
      sideColor: flipped ? PAPER.accent : PAPER.crossRed,
      sideStartF: 185,
    },
    { id: 'y1', labelTex: 'y_1' },
    { id: 'y2', labelTex: 'y_2' },
    { id: 'y3', labelTex: 'y_3' },
    {
      id: 'y4',
      labelTex: 'y_4',
      accentAfterF: 455,
      sideNote: flipped ? '满员配齐 ✓' : '空岗未配',
      sideColor: flipped ? PAPER.accent : PAPER.muted,
      sideStartF: 220,
    },
  ];

  const cardT = easeOutQuart(prog(frame, 355, 20));
  const strikeAreaT = easeOutQuart(prog(frame, 290, 16));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="zoom-dive"
        exitStyle="whip-right"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 112,
          }}
        >
          {/* Editorial Title */}
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 58,
              fontWeight: 700,
              color: PAPER.ink,
              letterSpacing: '-0.015em',
              lineHeight: 1.18,
            }}
          >
            为什么「先到先得」会卡死？
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={540} frame={frame} startF={14} durF={18} />
          </div>

          {/* Live Matching Counter + Strike-out Myth */}
          <div
            style={{
              marginTop: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 18,
              borderBottom: `1px solid ${PAPER.rule}`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                transform: `scale(${countPop.scale.toFixed(4)})`,
                transformOrigin: 'left center',
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 600, color: PAPER.muted }}>
                当前已匹配
              </span>
              <Tex
                math={flipped ? '|M\'| = 4 / 4' : '|M| = 3 / 4'}
                size={38}
                color={flipped ? PAPER.accent : PAPER.ink}
              />
              {frame >= 515 && (
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 26,
                    fontWeight: 700,
                    color: PAPER.accent,
                    marginLeft: 6,
                  }}
                >
                  +1
                </span>
              )}
              {frame >= 522 && <HandCheck size={34} frame={frame} startF={522} durF={12} />}
            </div>

            <div
              style={{
                position: 'relative',
                opacity: strikeAreaT,
                padding: '4px 10px',
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 27,
                  fontWeight: 600,
                  color: PAPER.soft,
                }}
              >
                推倒重来？
              </span>
              <HandStrike
                width={150}
                height={42}
                frame={frame}
                startF={312}
                durF={16}
                color={PAPER.accent}
                strokeWidth={5}
              />
            </div>
          </div>

          {/* 4x4 Bipartite Hero */}
          <div style={{ marginTop: 26 }}>
            <Bipartite4x4Graph
              surface="paper"
              frame={frame}
              width={928}
              height={492}
              leftX={248}
              rightX={680}
              rowYs={[94, 206, 318, 430]}
              edges={edges}
              nodes={nodes}
              leftHeaderTex="V_1"
              leftHeaderSub="4 名工程师"
              rightHeaderTex="V_2"
              rightHeaderSub="4 个岗位"
              enterStartF={16}
            />
          </div>

          {/* Bottom Core Mechanism Takeaway */}
          <div
            style={{
              marginTop: 26,
              padding: '24px 30px',
              borderLeft: `6px solid ${PAPER.accent}`,
              backgroundColor: 'rgba(255,255,255,0.58)',
              borderRadius: '0 12px 12px 0',
              opacity: cardT,
              transform: `translateY(${lerp(20, 0, cardT).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
              拉一条「换岗连锁路」：可增广交错路径 <Tex math="P" size={34} color={PAPER.accent} />
            </div>
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontFamily: FONT_SANS,
                fontSize: 26,
                color: PAPER.muted,
              }}
            >
              <span>路上红粗边与灰细边全部互换</span>
              <Tex math="|M|:\; 3 \;\longrightarrow\; 4" size={32} color={PAPER.accent} />
            </div>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — BIPARTITE TEST (Obsidian Lab, 0..1020f): 2-Coloring <=> No Odd Cycle
 * ============================================================================ */
export const Scene02Bipartite: React.FC<Ep12SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.5, ry: 1.2, rz: 0 },
    { f: 180, scale: 1.02, x: 0, y: 0, rx: 1.5, ry: 0, rz: 0 },
    { f: 465, scale: 1.03, x: 8, y: -4, rx: 1.8, ry: -1.4, rz: 0 },
    { f: 735, scale: 1.03, x: -8, y: -4, rx: 1.8, ry: 1.4, rz: 0 },
    { f: 990, scale: 1.01, x: 0, y: 0, rx: 1.0, ry: 0, rz: 0 },
  ];

  const ruleT = easeOutQuart(prog(frame, 185, 20));
  const legendT = easeOutCubic(prog(frame, 305, 18));
  const leftCardT = easeOutQuart(prog(frame, 463, 20));
  const leftResT = easeOutCubic(prog(frame, 625, 18));
  const rightCardT = easeOutQuart(prog(frame, 734, 20));
  const rightResT = easeOutCubic(prog(frame, 888, 18));

  const graphANodes = [
    { id: 'u1', x: 96, y: 74, labelTex: 'u_1', color: 'gold' as const, colorStartF: 552 },
    { id: 'u2', x: 244, y: 74, labelTex: 'u_2', color: 'accent' as const, colorStartF: 568 },
    { id: 'u3', x: 244, y: 222, labelTex: 'u_3', color: 'gold' as const, colorStartF: 584 },
    { id: 'u4', x: 96, y: 222, labelTex: 'u_4', color: 'accent' as const, colorStartF: 600 },
    { id: 'u5', x: 348, y: 148, labelTex: 'u_5', color: 'gold' as const, colorStartF: 614 },
  ];
  const graphAEdges = [
    { from: 'u1', to: 'u2' },
    { from: 'u2', to: 'u3' },
    { from: 'u3', to: 'u4' },
    { from: 'u4', to: 'u1' },
    { from: 'u2', to: 'u5' },
  ];

  const graphBNodes = [
    { id: 'v1', x: 158, y: 66, labelTex: 'v_1', color: 'gold' as const, colorStartF: 815 },
    { id: 'v2', x: 76, y: 218, labelTex: 'v_2', color: 'accent' as const, colorStartF: 840 },
    {
      id: 'v3',
      x: 240,
      y: 218,
      labelTex: 'v_3',
      color: 'gold' as const,
      colorStartF: 865,
      conflictStartF: 882,
    },
    { id: 'v4', x: 346, y: 218, labelTex: 'v_4', color: 'accent' as const, colorStartF: 900 },
  ];
  const graphBEdges = [
    { from: 'v1', to: 'v2', oddCycleStartF: 892 },
    { from: 'v2', to: 'v3', oddCycleStartF: 902 },
    { from: 'v3', to: 'v1', oddCycleStartF: 882, isConflictEdge: true },
    { from: 'v3', to: 'v4' },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="whip-right"
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 108,
          }}
        >
          {/* Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: LAB.ink }}>
              10 秒判别二部图
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
              题型 01
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={420} frame={frame} startF={14} durF={18} color={LAB.accent} />
          </div>

          {/* Core Equivalence Theorem Banner */}
          <div
            style={{
              marginTop: 32,
              padding: '24px 28px',
              backgroundColor: LAB.bgSurface,
              border: `1px solid ${LAB.ruleStrong}`,
              borderLeft: `5px solid ${LAB.gold}`,
              borderRadius: 12,
              opacity: ruleT,
              transform: `translateY(${lerp(18, 0, ruleT).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Tex
                math="\text{二部图} \;\Longleftrightarrow\; \text{不含任何奇圈} \;\Longleftrightarrow\; \text{可 } 2\text{-染色}"
                size={36}
                color={LAB.ink}
              />
            </div>

            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: `1px solid ${LAB.rule}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 28,
                opacity: legendT,
                fontFamily: FONT_SANS,
                fontSize: 24,
                color: LAB.muted,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    backgroundColor: LAB.gold,
                    display: 'inline-block',
                  }}
                />
                色 1（<Tex math="V_1" size={24} color={LAB.gold} />）
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    backgroundColor: LAB.accent,
                    display: 'inline-block',
                  }}
                />
                色 2（<Tex math="V_2" size={24} color={LAB.accent} />）
              </span>
              <span style={{ color: LAB.ink, fontWeight: 600 }}>相连两点必须不同色</span>
            </div>
          </div>

          {/* Side-by-Side Comparison: Graph A vs Graph B */}
          <div style={{ marginTop: 34, display: 'flex', gap: 26, alignItems: 'stretch' }}>
            {/* Graph A: Bipartite */}
            <div
              style={{
                flex: 1,
                padding: '26px 24px 28px',
                backgroundColor: LAB.bgSurface,
                border: `1.5px solid ${frame >= 635 ? 'rgba(215, 179, 108, 0.55)' : LAB.rule}`,
                borderRadius: 14,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: leftCardT,
                transform: `translateY(${lerp(22, 0, leftCardT).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: LAB.ink }}>
                    图 A · 是二部图
                  </div>
                  <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                    4 点环 + 挂边 <Tex math="(u_2, u_5)" size={22} color={LAB.muted} />
                  </div>
                </div>
                {frame >= 660 && (
                  <HandCheck size={42} frame={frame} startF={660} durF={14} color={LAB.gold} />
                )}
              </div>

              <div style={{ marginTop: 22 }}>
                <TwoColorMiniGraph
                  frame={frame}
                  width={402}
                  height={292}
                  nodes={graphANodes}
                  edges={graphAEdges}
                  drawStartF={470}
                />
              </div>

              <div
                style={{
                  marginTop: 24,
                  width: '100%',
                  paddingTop: 18,
                  borderTop: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  opacity: leftResT,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Tex math="V_1 = \{u_1,\, u_3,\, u_5\}" size={28} color={LAB.gold} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.gold }}>金点</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Tex math="V_2 = \{u_2,\, u_4\}" size={28} color={LAB.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.accent }}>红点</span>
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 700,
                    color: LAB.gold,
                    textAlign: 'center',
                  }}
                >
                  交替染色零冲突 ✓
                </div>
              </div>
            </div>

            {/* Graph B: Non-Bipartite */}
            <div
              style={{
                flex: 1,
                padding: '26px 24px 28px',
                backgroundColor: LAB.bgSurface,
                border: `1.5px solid ${frame >= 890 ? 'rgba(229, 75, 48, 0.60)' : LAB.rule}`,
                borderRadius: 14,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: rightCardT,
                transform: `translateY(${lerp(22, 0, rightCardT).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: LAB.ink }}>
                    图 B · 非二部图
                  </div>
                  <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                    三角形 + 挂边 <Tex math="(v_3, v_4)" size={22} color={LAB.muted} />
                  </div>
                </div>
                {frame >= 925 && (
                  <HandCross size={40} frame={frame} startF={925} durF={14} color={LAB.accent} />
                )}
              </div>

              <div style={{ marginTop: 22 }}>
                <TwoColorMiniGraph
                  frame={frame}
                  width={402}
                  height={292}
                  nodes={graphBNodes}
                  edges={graphBEdges}
                  drawStartF={742}
                  conflictOval={{ x: 16, y: 12, w: 284, h: 272, startF: 898 }}
                />
              </div>

              <div
                style={{
                  marginTop: 24,
                  width: '100%',
                  paddingTop: 18,
                  borderTop: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  opacity: rightResT,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <Tex math="v_1 - v_2 - v_3 - v_1" size={28} color={LAB.accent} />
                </div>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 23,
                    color: LAB.muted,
                    textAlign: 'center',
                  }}
                >
                  <Tex math="v_1, v_3" size={23} color={LAB.gold} /> 同色相撞 · 长 3 奇圈
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 700,
                    color: LAB.accent,
                    textAlign: 'center',
                  }}
                >
                  含奇数长圈，必非二部图 ✗
                </div>
              </div>
            </div>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — AUGMENTING PATH WALK (Warm Paper, 0..1920f)
 * Zero-skip slow-motion 5-edge walkthrough on 4x4 bipartite graph G
 * ============================================================================ */
export const Scene03AugmentWalk: React.FC<Ep12SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 220, scale: 1.02, x: 0, y: 0, rx: 1.2, ry: 0.6, rz: 0 },
    { f: 780, scale: 1.04, x: 0, y: -6, rx: 1.6, ry: -0.8, rz: 0 },
    { f: 1180, scale: 1.04, x: 0, y: -4, rx: 1.6, ry: 0.8, rz: 0 },
    { f: 1620, scale: 1.01, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 1890, scale: 1.01, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
  ];

  const activeStep = frame >= 1620 ? 3 : frame >= 879 ? 2 : frame >= 606 ? 1 : 0;

  const edges: BipartiteEdgeSpec[] = CORE_4X4_EDGES.map((e) => {
    const base: BipartiteEdgeSpec = {
      ...e,
      drawStartF: e.inM ? 175 : 445,
    };
    if (e.id === 'x1-y1') {
      base.matchStartF = 308;
      base.pathStep = { from: 'y1', to: 'x1', startF: 1135, durF: 32, stepNum: 2, isReturnM: true };
    } else if (e.id === 'x2-y2') {
      base.matchStartF = 355;
      base.dimAfterF = 1055;
    } else if (e.id === 'x3-y3') {
      base.matchStartF = 400;
      base.pathStep = { from: 'y3', to: 'x3', startF: 1274, durF: 32, stepNum: 4, isReturnM: true };
    } else if (e.id === 'x4-y1') {
      base.pathStep = { from: 'x4', to: 'y1', startF: 1060, durF: 34, stepNum: 1, isReturnM: false };
    } else if (e.id === 'x1-y3') {
      base.pathStep = { from: 'x1', to: 'y3', startF: 1195, durF: 34, stepNum: 3, isReturnM: false };
    } else if (e.id === 'x3-y4') {
      base.pathStep = { from: 'x3', to: 'y4', startF: 1338, durF: 36, stepNum: 5, isReturnM: false };
    } else {
      base.dimAfterF = 1055;
    }
    return base;
  });

  const nodes: BipartiteNodeSpec[] = [
    { id: 'x1', labelTex: 'x_1', accentAfterF: 1165, popAtF: 1165 },
    { id: 'x2', labelTex: 'x_2' },
    { id: 'x3', labelTex: 'x_3', accentAfterF: 1304, popAtF: 1304 },
    {
      id: 'x4',
      labelTex: 'x_4',
      ovalStartF: 782,
      accentAfterF: 782,
      popAtF: 1060,
      sideNote: '非饱和起点',
      sideColor: PAPER.accent,
      sideStartF: 782,
    },
    { id: 'y1', labelTex: 'y_1', goldAfterF: 1094, popAtF: 1094 },
    { id: 'y2', labelTex: 'y_2' },
    { id: 'y3', labelTex: 'y_3', goldAfterF: 1230, popAtF: 1230 },
    {
      id: 'y4',
      labelTex: 'y_4',
      ovalStartF: 826,
      accentAfterF: 826,
      popAtF: 1372,
      sideNote: '非饱和终点',
      sideColor: PAPER.accent,
      sideStartF: 826,
    },
  ];

  const trackerT = easeOutQuart(prog(frame, 535, 18));
  const chainT = easeOutQuart(prog(frame, 950, 18));
  const summaryT = easeOutCubic(prog(frame, 1435, 18));
  const defT = easeOutQuart(prog(frame, 1622, 18));

  const chainSteps = [
    { tex: 'x_4', arrow: null, revealF: 950, isM: false },
    { tex: 'y_1', arrow: '\\notin M', revealF: 1060, isM: false },
    { tex: 'x_1', arrow: '\\in M', revealF: 1135, isM: true },
    { tex: 'y_3', arrow: '\\notin M', revealF: 1195, isM: false },
    { tex: 'x_3', arrow: '\\in M', revealF: 1274, isM: true },
    { tex: 'y_4', arrow: '\\notin M', revealF: 1338, isM: false },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="whip-right"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 96,
          }}
        >
          {/* Header + Clean Edge Legend */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
              手把手找「可增广交错路径」
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
              题型 02
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              paddingBottom: 14,
              borderBottom: `1px solid ${PAPER.rule}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: FONT_SANS,
              fontSize: 23,
              color: PAPER.muted,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 34, height: 6, backgroundColor: PAPER.accent, borderRadius: 3 }} />
              粗红实线：匹配边 <Tex math="\in M" size={23} color={PAPER.accent} />（3 条）
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 34, height: 2.5, backgroundColor: 'rgba(23,23,23,0.35)' }} />
              细灰线：非匹配边 <Tex math="\notin M" size={23} color={PAPER.muted} />（5 条）
            </span>
          </div>

          {/* 4x4 Core Graph G */}
          <div style={{ marginTop: 16 }}>
            <Bipartite4x4Graph
              surface="paper"
              frame={frame}
              width={928}
              height={492}
              leftX={248}
              rightX={680}
              rowYs={[92, 204, 316, 428]}
              edges={edges}
              nodes={nodes}
              leftHeaderTex="V_1"
              rightHeaderTex="V_2"
              enterStartF={162}
            />
          </div>

          {/* 3-Step Tracker Strip */}
          <div
            style={{
              marginTop: 18,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 14,
              opacity: trackerT,
              transform: `translateY(${lerp(14, 0, trackerT).toFixed(1)}px)`,
            }}
          >
            {[
              { n: 1, title: '01 圈非饱和点', sub: <span>未连红线的孤单点</span> },
              {
                n: 2,
                title: '02 走细退粗交替',
                sub: <Tex math="\notin M \to \in M \to \notin M \dots" size={18} color={PAPER.muted} />,
              },
              { n: 3, title: '03 贴标准定义', sub: <span>首尾均非饱和 = 增广路</span> },
            ].map((st) => {
              const isAct = activeStep === st.n;
              const isDone = activeStep > st.n;
              return (
                <div
                  key={st.n}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 10,
                    backgroundColor: isAct ? 'rgba(217, 68, 41, 0.10)' : 'rgba(255,255,255,0.48)',
                    border: isAct
                      ? `2px solid ${PAPER.accent}`
                      : `1px solid ${PAPER.ruleStrong}`,
                    opacity: activeStep === 0 || isAct || isDone ? 1 : 0.52,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 23,
                      fontWeight: 700,
                      color: isAct ? PAPER.accent : PAPER.ink,
                    }}
                  >
                    {st.title}
                  </div>
                  <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 19, color: PAPER.muted }}>
                    {st.sub}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Progressive Augmenting Path Chain */}
          <div
            style={{
              marginTop: 22,
              padding: '20px 24px',
              backgroundColor: 'rgba(255,255,255,0.68)',
              border: `1.5px solid ${PAPER.ruleStrong}`,
              borderRadius: 12,
              opacity: chainT,
              transform: `translateY(${lerp(14, 0, chainT).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: PAPER.ink }}>
                实时路径追踪 <Tex math="P" size={25} color={PAPER.accent} />
              </span>
              {summaryT > 0.01 && (
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 22,
                    fontWeight: 700,
                    color: PAPER.accent,
                    opacity: summaryT,
                  }}
                >
                  共 5 条边（3 细 2 粗）· 首尾非饱和 ✓
                </span>
              )}
            </div>

            <div
              style={{
                marginTop: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                minHeight: 62,
              }}
            >
              {chainSteps.map((cs, i) => {
                const stT = easeOutCubic(prog(frame, cs.revealF, 14));
                if (stT <= 0.01) return null;
                const isEndpoint = i === 0 || i === chainSteps.length - 1;
                return (
                  <React.Fragment key={i}>
                    {cs.arrow && (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          opacity: stT,
                          margin: '0 2px',
                        }}
                      >
                        <Tex
                          math={cs.arrow}
                          size={19}
                          color={cs.isM ? PAPER.accent : '#9E6E1E'}
                        />
                        <div
                          style={{
                            width: 64,
                            height: cs.isM ? 4.5 : 0,
                            borderTop: cs.isM ? 'none' : '3px dashed #9E6E1E',
                            backgroundColor: cs.isM ? PAPER.accent : 'transparent',
                            borderRadius: 2,
                            marginTop: 4,
                          }}
                        />
                      </div>
                    )}
                    <div
                      style={{
                        padding: '6px 12px',
                        borderRadius: 10,
                        backgroundColor: isEndpoint ? 'rgba(217, 68, 41, 0.14)' : PAPER.card,
                        border: isEndpoint
                          ? `2px solid ${PAPER.accent}`
                          : `1.5px solid ${PAPER.ruleStrong}`,
                        opacity: stT,
                        transform: `scale(${lerp(0.88, 1, stT).toFixed(3)})`,
                      }}
                    >
                      <Tex math={cs.tex} size={31} color={isEndpoint ? PAPER.accent : PAPER.ink} />
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Step 3 Formal Exam Definition */}
          {defT > 0.01 && (
            <div
              style={{
                marginTop: 18,
                padding: '18px 24px',
                borderLeft: `6px solid ${PAPER.accent}`,
                backgroundColor: 'rgba(217, 68, 41, 0.08)',
                borderRadius: '0 12px 12px 0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: defT,
                transform: `translateY(${lerp(16, 0, defT).toFixed(1)}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.ink }}>
                  考场定义：可增广交错路径 <Tex math="P" size={30} color={PAPER.accent} />
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                  边在 <Tex math="M" size={23} color={PAPER.accent} /> 与{' '}
                  <Tex math="E \setminus M" size={23} color={PAPER.ink} /> 间交替，且起点终点均非饱和
                </div>
              </div>
              <HandCheck size={40} frame={frame} startF={1780} durF={14} />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
