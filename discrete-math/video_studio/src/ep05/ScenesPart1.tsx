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
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandOval,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { DirectedGraph3, EdgeDegreeDemo, Matrix3x3 } from './GraphPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep05SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 锁定图论最稳纯计算分 (Warm Paper, local 0..550f)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep05SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 0, y: 20, rx: 3.0, ry: -1.5, rz: 0 },
    { f: 140, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 340, scale: 1.01, x: 0, y: -4, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 550, scale: 1.03, x: 0, y: -8, rx: 2.0, ry: 0, rz: 0 },
  ];

  const tools = [
    {
      num: '01',
      name: '握手定理',
      tex: '\\sum d(v) = 2m',
      note: '算度数与顶点数',
      enterF: 118,
    },
    {
      num: '02',
      name: '邻接矩阵',
      tex: 'A^l',
      note: '数通路与回路条数',
      enterF: 154,
    },
    {
      num: '03',
      name: 'Dijkstra',
      tex: 'v_1 \\to v_n',
      note: '求单源最短路径',
      enterF: 192,
    },
  ];

  const showDistinction = frame >= 242;
  const dist1T = easeOutQuart(prog(frame, 316, 18));
  const dist2T = easeOutQuart(prog(frame, 417, 18));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="cut"
        exitStyle="zoom-dive"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 132,
          }}
        >
          {/* Editorial Title */}
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 27,
              fontWeight: 700,
              color: PAPER.accent,
              opacity: easeOutCubic(prog(frame, 6, 14)),
            }}
          >
            离散数学 · 锁定图论最稳纯计算分
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_SERIF,
              fontSize: 66,
              fontWeight: 700,
              color: PAPER.ink,
              letterSpacing: '-0.01em',
              opacity: easeOutQuart(prog(frame, 10, 18)),
            }}
          >
            图论纯计算三件套
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={515} frame={frame} startF={22} durF={20} />
          </div>

          {/* 3 Minimal Formula Tools */}
          <div
            style={{
              marginTop: 46,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 18,
            }}
          >
            {tools.map((tl) => {
              const t = easeOutQuart(prog(frame, tl.enterF, 16));
              const pop = anticipatePop(frame, tl.enterF, 14, {
                alreadyVisible: true,
                dipScale: 0.96,
                overshootScale: 1.05,
                crouchY: 3,
              });
              return (
                <div
                  key={tl.num}
                  style={{
                    padding: '24px 18px 22px',
                    borderRadius: 14,
                    backgroundColor: PAPER.card,
                    border: `1.5px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                      {tl.num}
                    </span>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.ink }}>
                      {tl.name}
                    </span>
                  </div>
                  <div style={{ height: 54, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Tex math={tl.tex} size={36} color={PAPER.accent} />
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: PAPER.muted }}>
                    {tl.note}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Key Exam Distinction: Shortest Path vs MST */}
          {showDistinction && (
            <div
              style={{
                marginTop: 52,
                opacity: easeOutQuart(prog(frame, 244, 16)),
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 36,
                  fontWeight: 700,
                  color: PAPER.ink,
                  marginBottom: 22,
                }}
              >
                先分清最常混的两种问法：
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {/* Row 1: Dijkstra */}
                <div
                  style={{
                    padding: '24px 28px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(217, 68, 41, 0.08)',
                    borderLeft: `5px solid ${PAPER.accent}`,
                    borderTop: `1px solid rgba(217,68,41,0.28)`,
                    borderRight: `1px solid rgba(217,68,41,0.28)`,
                    borderBottom: `1px solid rgba(217,68,41,0.28)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    opacity: dist1T,
                    transform: `translateY(${lerp(16, 0, dist1T).toFixed(1)}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.ink }}>
                      问「从起点到终点最短路」
                    </div>
                    <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                      两点之间只找一条最短路径
                    </div>
                  </div>
                  <div style={{ position: 'relative', padding: '4px 10px' }}>
                    <HighlightSweep
                      frame={frame}
                      startF={356}
                      durF={16}
                      style={{ left: -4, right: -4, bottom: 2, height: 18, zIndex: 0 }}
                    />
                    <span
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        fontFamily: FONT_SERIF,
                        fontSize: 36,
                        fontWeight: 700,
                        color: PAPER.accent,
                      }}
                    >
                      用 Dijkstra
                    </span>
                  </div>
                </div>

                {/* Row 2: MST */}
                <div
                  style={{
                    padding: '24px 28px',
                    borderRadius: 14,
                    backgroundColor: PAPER.card,
                    borderLeft: `5px solid ${PAPER.ink}`,
                    borderTop: `1px solid ${PAPER.ruleStrong}`,
                    borderRight: `1px solid ${PAPER.ruleStrong}`,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    opacity: dist2T,
                    transform: `translateY(${lerp(16, 0, dist2T).toFixed(1)}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.ink }}>
                      问「把所有点连成网总造价最省」
                    </div>
                    <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                      全部顶点连通，总边权最小
                    </div>
                  </div>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                    用最小生成树
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — TOOL 1: HANDSHAKE THEOREM (Obsidian Lab, local 0..1420f)
 * ============================================================================ */
export const Scene02Handshake: React.FC<Ep05SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 0, y: 18, rx: 3.0, ry: -1.6, rz: 0 },
    { f: 220, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 785, scale: 1.01, x: 0, y: 4, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1180, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0.5, rz: 0 },
    { f: 1420, scale: 0.96, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 1: Theorem Intuition + 2 Conclusions (0..784)
  const p1Out = easeInOutCubic(prog(frame, 766, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: Example 1 (784..1420)
  const p2In = easeOutQuart(prog(frame, 786, 18));

  const buckets = [
    { deg: '4 度点', count: '3 个', formula: 'd = 4', accent: false, enterF: 889 },
    { deg: '3 度点', count: '4 个', formula: 'd = 3', accent: false, enterF: 932 },
    { deg: '2 度点', count: 'k 个', formula: 'd = 2', accent: true, enterF: 976 },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="zoom-dive"
        exitStyle="pull-out"
      >
        {/* Phase 1: Intuition, Formula, and 2 Corollaries */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 120,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
              工具 01 · 30 秒稳拿分
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: LAB.ink }}>
              握手定理
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={270} frame={frame} startF={24} durF={18} color={LAB.accent} />
            </div>

            {/* Symbol Translation Strip */}
            {frame >= 112 && (
              <div
                style={{
                  marginTop: 28,
                  padding: '18px 24px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                  opacity: easeOutQuart(prog(frame, 114, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Tex math="d(v)" size={34} color={LAB.gold} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.ink }}>
                    点连出的边数（度数）
                  </span>
                </div>
                <div style={{ width: 1.5, height: 28, backgroundColor: LAB.ruleStrong }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Tex math="m" size={34} color={LAB.gold} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.ink }}>
                    图的总边数
                  </span>
                </div>
              </div>
            )}

            {/* Visual Demo: Edge -> 2 endpoints + Self-Loop Trap */}
            {frame >= 246 && (
              <div style={{ marginTop: 26, opacity: easeOutQuart(prog(frame, 248, 16)) }}>
                <EdgeDegreeDemo
                  frame={frame}
                  edgeStartF={254}
                  loopStartF={627}
                  ovalStartF={724}
                />
              </div>
            )}

            {/* Main Formula */}
            {frame >= 338 && (
              <div
                style={{
                  marginTop: 26,
                  padding: '22px 30px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(229, 75, 48, 0.12)',
                  border: `2px solid ${LAB.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 341, 16)),
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.accent }}>
                  握手定理核心公式
                </span>
                <Tex math="\sum_{i=1}^{n} d(v_i) = 2m" size={48} color={LAB.ink} />
              </div>
            )}

            {/* 2 Scoring Corollaries */}
            {frame >= 468 && (
              <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: '18px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(243, 239, 231, 0.04)',
                    border: `1px solid ${LAB.rule}`,
                    opacity: easeOutQuart(prog(frame, 540, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: LAB.gold }}>
                    01
                  </span>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
                    奇度顶点必为<span style={{ color: LAB.accent }}>偶数个</span>
                  </span>
                  <span style={{ marginLeft: 'auto', fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                    总和 <Tex math="2m" size={24} color={LAB.gold} /> 必为偶数
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    padding: '18px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(229, 75, 48, 0.08)',
                    border: `1.5px solid rgba(229, 75, 48, 0.45)`,
                    opacity: easeOutQuart(prog(frame, 625, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: LAB.accent }}>
                    02
                  </span>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
                    自环两头接同一点 → 1 个自环算 <span style={{ color: LAB.accent }}>2 度</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Example 1 (m=16, 3x deg4, 4x deg3, k x deg2 -> n=11) */}
        {frame >= 784 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 124,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
                例 1 · 求总顶点数 <Tex math="n" size={48} color={LAB.accent} />
              </span>
              <Tex math="m = 16" size={36} color={LAB.gold} />
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted, lineHeight: 1.5 }}>
              无向图有 <Tex math="16" size={27} color={LAB.ink} /> 条边，3 个 4 度点、4 个 3 度点，其余全为 2 度点。
            </div>

            {/* 3 Degree Buckets */}
            <div
              style={{
                marginTop: 34,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 20,
              }}
            >
              {buckets.map((b) => {
                const bt = easeOutQuart(prog(frame, b.enterF, 14));
                return (
                  <div
                    key={b.deg}
                    style={{
                      padding: '24px 18px',
                      borderRadius: 14,
                      backgroundColor: b.accent ? 'rgba(229, 75, 48, 0.14)' : 'rgba(243, 239, 231, 0.04)',
                      border: `1.8px solid ${b.accent ? LAB.accent : LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      opacity: bt,
                      transform: `translateY(${lerp(14, 0, bt).toFixed(1)}px)`,
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: b.accent ? LAB.accent : LAB.muted }}>
                      {b.deg}
                    </span>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: b.accent ? LAB.accent : LAB.ink }}>
                      {b.count}
                    </span>
                    <Tex math={b.formula} size={24} color={b.accent ? LAB.gold : LAB.muted} />
                  </div>
                );
              })}
            </div>

            {/* Step 1: Plug into Handshake Theorem */}
            {frame >= 1094 && (
              <div
                style={{
                  marginTop: 42,
                  paddingTop: 28,
                  borderTop: `1px solid ${LAB.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 1098, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.gold }}>
                  第 1 步 · 代入握手定理 <Tex math="\sum d(v) = 2m" size={26} color={LAB.gold} />
                </div>
                <div style={{ marginTop: 18 }}>
                  <Tex
                    math="2 \times 16 = 3 \times 4 + 4 \times 3 + 2k"
                    size={42}
                    color={LAB.ink}
                  />
                </div>
                <div style={{ marginTop: 18 }}>
                  <Tex
                    math="32 = 12 + 12 + 2k = 24 + 2k"
                    size={44}
                    color={LAB.gold}
                  />
                </div>
              </div>
            )}

            {/* Step 2 & 3: Solve k and n */}
            {frame >= 1262 && (
              <div
                style={{
                  marginTop: 42,
                  padding: '26px 30px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(229, 75, 48, 0.12)',
                  border: `2px solid ${LAB.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 1265, 16)),
                }}
              >
                <Tex math="k = 4" size={46} color={LAB.gold} />
                <Tex math="\implies" size={40} color={LAB.muted} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <div style={{ position: 'relative', padding: '8px 24px' }}>
                    <Tex math="n = 3 + 4 + 4 = 11" size={44} color={LAB.accent} />
                    <HandOval
                      width={462}
                      height={84}
                      frame={frame}
                      startF={1320}
                      durF={16}
                      color={LAB.accent}
                      strokeWidth={3.8}
                      style={{ position: 'absolute', left: -12, top: -8 }}
                    />
                  </div>
                  <HandCheck size={40} frame={frame} startF={1345} durF={12} color={LAB.accent} />
                </div>
              </div>
            )}
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — TOOL 2: ADJACENCY MATRIX A^l (Warm Paper, local 0..1390f)
 * ============================================================================ */
export const Scene03MatrixAl: React.FC<Ep05SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 240, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 650, scale: 1.02, x: 0, y: -4, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 860, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1390, scale: 1.03, x: 0, y: -4, rx: 2.0, ry: 0, rz: 0 },
  ];

  const A = [
    [0, 1, 1],
    [0, 0, 1],
    [1, 0, 0],
  ];
  const A2 = [
    [1, 0, 1],
    [1, 0, 0],
    [0, 1, 1],
  ];

  // Phase 1: Graph + Matrix A -> A^2 Row1 x Col3 spotlight (0..842)
  const p1Out = easeInOutCubic(prog(frame, 824, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: 3 Golden Readout Rules (842..1390)
  const p2In = easeOutQuart(prog(frame, 844, 18));

  const showDotSpotlight = frame >= 380;
  const showPathLink = frame >= 650;

  // Phase 2 dynamic matrix highlights synchronized to narration
  const p2HighlightCell: [number, number] | null =
    frame >= 898 && frame < 1076 ? [0, 2] : null;
  const p2HighlightAll = frame >= 1076 && frame < 1175;
  const p2HighlightDiag = frame >= 1175;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="pull-out"
        exitStyle="zoom-dive"
        paperTextureSrc={PAPER_TEXTURE}
      >
        {/* Phase 1: 3-Node Digraph + Matrix A + A^2 Row×Col Intuition */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 108,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                  工具 02 · 矩阵乘法数步数
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
                  邻接矩阵 <Tex math="A^l" size={54} color={PAPER.accent} /> 算通路
                </div>
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                有边填 1 · 没边填 0
              </div>
            </div>

            {/* Top Row: 3-Node Directed Graph + Matrix A */}
            <div
              style={{
                marginTop: 22,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              <div
                style={{
                  padding: '10px 10px',
                  borderRadius: 14,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                }}
              >
                <DirectedGraph3
                  frame={frame}
                  enterStartF={164}
                  highlightPath2F={660}
                  width={420}
                  height={296}
                />
              </div>

              <Matrix3x3
                titleTex="A ="
                values={A}
                frame={frame}
                enterStartF={248}
                highlightRow={showDotSpotlight ? 0 : null}
                highlightCol={showDotSpotlight ? 2 : null}
                cellSize={66}
              />
            </div>

            {/* Bottom Row: Matrix A^2 + Dot-Product Path Explanation */}
            {frame >= 350 && (
              <div
                style={{
                  marginTop: 34,
                  paddingTop: 28,
                  borderTop: `1.5px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 24,
                  opacity: easeOutQuart(prog(frame, 352, 16)),
                }}
              >
                <Matrix3x3
                  titleTex="A^2 ="
                  values={A2}
                  frame={frame}
                  enterStartF={356}
                  highlightCell={showDotSpotlight ? [0, 2] : null}
                  cellSize={66}
                />

                {/* Right: Row 1 x Col 3 Spotlight Box */}
                <div
                  style={{
                    flex: 1,
                    padding: '22px 24px',
                    borderRadius: 14,
                    backgroundColor: showPathLink ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
                    border: `2px solid ${showDotSpotlight ? PAPER.accent : PAPER.ruleStrong}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                    第 1 行 × 第 3 列 → <Tex math="(A^2)_{13}" size={28} color={PAPER.accent} />
                  </div>

                  {frame >= 460 && (
                    <div style={{ opacity: easeOutCubic(prog(frame, 464, 14)) }}>
                      <Tex
                        math="0\times 1 + \mathbf{1\times 1} + 1\times 0 = 1"
                        size={31}
                        color={PAPER.ink}
                      />
                    </div>
                  )}

                  {showPathLink && (
                    <div
                      style={{
                        marginTop: 4,
                        paddingTop: 14,
                        borderTop: `1px solid ${PAPER.rule}`,
                        opacity: easeOutQuart(prog(frame, 652, 16)),
                      }}
                    >
                      <div style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                        中间的 <Tex math="1 \times 1" size={25} color={PAPER.accent} /> 对应 2 步路：
                      </div>
                      <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Tex math="v_1 \to v_2 \to v_3" size={34} color={PAPER.accent} />
                        <HandCheck size={30} frame={frame} startF={799} durF={12} color={PAPER.accent} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: 3 Golden Readout Rules on A^2 */}
        {frame >= 840 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 112,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
              读表铁律 · 考试直接抄
            </div>
            <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
              从 <Tex math="A^l" size={54} color={PAPER.accent} /> 一眼读出 3 个答案
            </div>

            {/* Centered Live A^2 Matrix */}
            <div style={{ marginTop: 26, display: 'flex', justifyContent: 'center' }}>
              <Matrix3x3
                titleTex="A^2 ="
                values={A2}
                frame={frame}
                enterStartF={846}
                highlightCell={p2HighlightCell}
                highlightAllNonZero={p2HighlightAll}
                highlightDiag={p2HighlightDiag}
                cellSize={72}
              />
            </div>

            {/* 3 Readout Rules */}
            <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Rule 1 */}
              <div
                style={{
                  padding: '20px 26px',
                  borderRadius: 14,
                  backgroundColor: p2HighlightCell ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
                  border: `1.8px solid ${p2HighlightCell ? PAPER.accent : PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  opacity: easeOutQuart(prog(frame, 898, 16)),
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.ink }}>
                    ① 单个元素 <Tex math="(A^l)_{ij}" size={30} color={PAPER.accent} />
                  </div>
                  <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                    从 <Tex math="v_i" size={25} color={PAPER.ink} /> 到 <Tex math="v_j" size={25} color={PAPER.ink} /> 恰好走 <Tex math="l" size={25} color={PAPER.ink} /> 步的通路数
                  </div>
                </div>
                <Tex math="(A^2)_{13} = 1" size={32} color={PAPER.accent} />
              </div>

              {/* Rule 2 */}
              <div
                style={{
                  padding: '20px 26px',
                  borderRadius: 14,
                  backgroundColor: p2HighlightAll ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
                  border: `1.8px solid ${p2HighlightAll ? PAPER.accent : PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  opacity: easeOutQuart(prog(frame, 1076, 16)),
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.ink }}>
                    ② 全矩阵元素之和
                  </div>
                  <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                    长为 <Tex math="l" size={25} color={PAPER.ink} /> 的通路总数
                  </div>
                </div>
                <Tex math="1+1+1+1+1 = 5" size={30} color={PAPER.accent} />
              </div>

              {/* Rule 3 */}
              <div
                style={{
                  padding: '20px 26px',
                  borderRadius: 14,
                  backgroundColor: p2HighlightDiag ? 'rgba(217, 68, 41, 0.10)' : PAPER.card,
                  border: `2px solid ${p2HighlightDiag ? PAPER.accent : PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  opacity: easeOutQuart(prog(frame, 1175, 16)),
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.ink }}>
                    ③ 主对角线之和 <Tex math="\operatorname{tr}(A^l)" size={30} color={PAPER.accent} />
                  </div>
                  <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                    走 <Tex math="l" size={25} color={PAPER.ink} /> 步回到起点的回路总数
                  </div>
                </div>
                <div style={{ position: 'relative', padding: '6px 20px' }}>
                  <Tex math="1 + 0 + 1 = 2" size={32} color={PAPER.accent} />
                  <HandOval
                    width={256}
                    height={68}
                    frame={frame}
                    startF={1305}
                    durF={16}
                    color={PAPER.accent}
                    strokeWidth={3.8}
                    style={{ position: 'absolute', left: -10, top: -9 }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
