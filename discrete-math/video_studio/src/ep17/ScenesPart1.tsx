import React from 'react';
import { staticFile } from 'remotion';
import { Tex } from '../ep01/MathPrimitives';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { CameraKeyframe, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandCross,
  HandOval,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { BoolMatrix3x3, CellCoord, Digraph3, DigraphEdge, PropCheckRow } from './RelationMatrixPrimitives';

export interface Ep17SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 二元关系 3 处高频栽跟头 (local 0..590f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep17SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 140, scale: 1.01, x: 0, y: 0, rx: 1.4, ry: 0.4, rz: 0 },
    { f: 440, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: -0.4, rz: 0 },
    { f: 590, scale: 1.04, x: 0, y: -12, rx: 2.0, ry: 0.6, rz: 0 },
  ];

  const traps = [
    {
      num: '01',
      title: '左复合方向写反',
      sub: '先走左边还是先走右边？一写反全题清零',
      tex: 'R \\circ S \\;\\neq\\; S \\circ R',
      enterF: 128,
    },
    {
      num: '02',
      title: '五大性质漏反例 / 概念混淆',
      sub: '判否不写反例必扣分，且不自反 ≠ 反自反',
      tex: '\\text{不自反} \\;\\neq\\; \\text{反自反}',
      enterF: 243,
    },
    {
      num: '03',
      title: '复合闭包顺序傻傻分不清',
      sub: '先传递再对称，结果往往不再传递',
      tex: 's(t(R)) \\;\\stackrel{?}{=}\\; t(s(R))',
      enterF: 377,
    },
  ];

  const hookT = easeOutQuart(prog(frame, 475, 18));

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
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 146,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 700,
              color: PAPER.ink,
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}
          >
            关系左复合 · 性质 · 闭包
          </div>
          <div style={{ marginTop: 10 }}>
            <HandUnderline width={540} frame={frame} startF={14} durF={22} />
          </div>
          <div
            style={{
              marginTop: 22,
              fontFamily: FONT_SANS,
              fontSize: 30,
              fontWeight: 500,
              color: PAPER.muted,
              opacity: easeOutCubic(prog(frame, 36, 16)),
            }}
          >
            二元关系大题，考场最容易栽跟头的 <span style={{ color: PAPER.accent, fontWeight: 700 }}>3 处细节</span>
          </div>

          {/* 3 Trap Rows */}
          <div style={{ marginTop: 52, display: 'flex', flexDirection: 'column', gap: 36 }}>
            {traps.map((tr) => {
              const t = easeOutQuart(prog(frame, tr.enterF, 18));
              return (
                <div
                  key={tr.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 24,
                    paddingBottom: 28,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 42,
                      fontWeight: 700,
                      color: PAPER.accent,
                      lineHeight: 1.08,
                      width: 60,
                      flexShrink: 0,
                    }}
                  >
                    {tr.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONT_SERIF,
                          fontSize: 38,
                          fontWeight: 700,
                          color: PAPER.ink,
                        }}
                      >
                        {tr.title}
                      </span>
                      <HandCross size={30} frame={frame} startF={tr.enterF + 14} durF={10} color={PAPER.accent} />
                    </div>
                    <div
                      style={{
                        marginTop: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 14,
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>
                        {tr.sub}
                      </span>
                      <Tex math={tr.tex} size={27} color={PAPER.accent} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Promise Band */}
          {frame >= 470 && (
            <div
              style={{
                marginTop: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 28,
                padding: '24px 30px',
                borderLeft: `6px solid ${PAPER.accent}`,
                backgroundColor: 'rgba(23, 23, 23, 0.035)',
                borderRadius: '0 10px 10px 0',
                opacity: hookT,
                transform: `translateY(${lerp(16, 0, hookT).toFixed(1)}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.ink }}>
                  用 <Tex math="3 \times 3" size={38} color={PAPER.accent} /> 布尔矩阵
                </div>
                <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>
                  左复合 · 5 性质 · 复合闭包，一次全部讲透
                </div>
              </div>
              <BoolMatrix3x3
                surface="paper"
                frame={frame}
                matrix={[
                  [0, 1, 0],
                  [0, 0, 1],
                  [1, 0, 0],
                ]}
                cellSize={34}
                enterF={478}
                accentCells={[[0, 1], [1, 2], [2, 0]]}
              />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — LEFT COMPOSITION: 布尔矩阵乘法秒算左复合 (local 0..1580f, Obsidian Lab)
 * ============================================================================ */
const M_R = [
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 0],
];
const M_S = [
  [1, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
];
const M_ROS = [
  [1, 0, 0],
  [0, 1, 0],
  [1, 0, 0],
];
const M_R2 = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 1, 0],
];
const M_RT = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 1, 0],
];

export const Scene02LeftComp: React.FC<Ep17SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 12, rx: 2.4, ry: -1.2, rz: 0 },
    { f: 180, scale: 1.01, x: 0, y: 0, rx: 1.5, ry: 0.4, rz: 0 },
    { f: 820, scale: 1.03, x: 0, y: -12, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1150, scale: 1.01, x: 0, y: 0, rx: 1.4, ry: 0.5, rz: 0 },
    { f: 1580, scale: 1.03, x: 0, y: -8, rx: 1.6, ry: 0, rz: 0 },
  ];

  const isPhaseB = frame >= 1150;

  // Row-dot-col active step in Phase A
  let activeRow: number | undefined = undefined;
  let activeCol: number | undefined = undefined;
  let rosAccent: CellCoord[] = [];
  if (frame >= 830 && frame < 939) {
    activeRow = 0;
    activeCol = 0;
    rosAccent = [[0, 0]];
  } else if (frame >= 939 && frame < 1042) {
    activeRow = 1;
    activeCol = 1;
    rosAccent = [[1, 1]];
  } else if (frame >= 1042 && frame < 1150) {
    activeRow = 2;
    activeCol = 0;
    rosAccent = [[0, 0], [1, 1], [2, 0]];
  }

  const rosRevealFrames = [
    [855, 865, 875],
    [960, 970, 980],
    [1062, 1072, 1082],
  ];

  const ruleT = easeOutQuart(prog(frame, 441, 18));
  const matEqT = easeOutQuart(prog(frame, 598, 18));
  const phaseBT = easeOutQuart(prog(frame, 1154, 18));
  const invT = easeOutQuart(prog(frame, 1372, 18));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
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
          {/* Scene Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: LAB.ink }}>
              布尔矩阵秒算左复合
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.accent }}>
              题型 01
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={420} frame={frame} startF={14} durF={18} color={LAB.accent} />
          </div>

          {/* Given Sets Strip */}
          <div
            style={{
              marginTop: 26,
              padding: '18px 22px',
              borderRadius: 10,
              backgroundColor: 'rgba(243, 239, 231, 0.045)',
              border: `1px solid ${LAB.rule}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              opacity: easeOutCubic(prog(frame, 150, 14)),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Tex math="A = \{1,\, 2,\, 3\}" size={30} color={LAB.gold} />
              {frame >= 216 && (
                <div style={{ opacity: easeOutCubic(prog(frame, 216, 12)) }}>
                  <Tex
                    math="R = \{\langle 1,2\rangle,\; \langle 2,3\rangle,\; \langle 3,1\rangle\}"
                    size={29}
                    color={LAB.ink}
                  />
                </div>
              )}
            </div>
            {frame >= 326 && (
              <div style={{ opacity: easeOutCubic(prog(frame, 326, 12)) }}>
                <Tex
                  math="S = \{\langle 1,1\rangle,\; \langle 2,1\rangle,\; \langle 3,2\rangle\}"
                  size={29}
                  color={LAB.ink}
                />
              </div>
            )}
          </div>

          {/* ================= PHASE A: Left Composition Rule + Matrix Multiply ================= */}
          {!isPhaseB ? (
            <div style={{ marginTop: 30 }}>
              {/* Direction Iron Law */}
              <div
                style={{
                  padding: '22px 24px',
                  borderRadius: 12,
                  borderLeft: `5px solid ${LAB.accent}`,
                  backgroundColor: 'rgba(229, 75, 48, 0.08)',
                  opacity: ruleT,
                  transform: `translateY(${lerp(14, 0, ruleT).toFixed(1)}px)`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 14,
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
                    方向铁律：先走左 R，再走右 S
                  </span>
                  {frame >= 717 && (
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 24,
                        fontWeight: 700,
                        color: LAB.gold,
                        opacity: easeOutCubic(prog(frame, 717, 12)),
                      }}
                    >
                      布尔加：<Tex math="1 + 1 = 1" size={26} color={LAB.gold} />
                    </span>
                  )}
                </div>

                {/* x --R--> y --S--> z visual chain */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <Tex
                    math="\langle x,z\rangle \in R \circ S \iff \exists y,\; \langle x,y\rangle \in R \land \langle y,z\rangle \in S"
                    size={27}
                    color={LAB.ink}
                  />
                </div>

                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 24,
                    paddingTop: 10,
                    borderTop: `1px solid ${LAB.rule}`,
                  }}
                >
                  <Tex math="x \xrightarrow{\;\;\text{先走左 } R\;\;} y \xrightarrow{\;\;\text{再走右 } S\;\;} z" size={30} color={LAB.gold} />
                  {frame >= 598 && (
                    <span style={{ opacity: matEqT }}>
                      <Tex math="\;\;\Longleftrightarrow\;\; M_{R \circ S} = M_R \odot M_S" size={30} color={LAB.accent} />
                    </span>
                  )}
                </div>
              </div>

              {/* Three 3x3 Matrices Side-by-Side */}
              {frame >= 598 && (
                <div
                  style={{
                    marginTop: 38,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: matEqT,
                    transform: `translateY(${lerp(16, 0, matEqT).toFixed(1)}px)`,
                  }}
                >
                  <BoolMatrix3x3
                    surface="lab"
                    frame={frame}
                    matrix={M_R}
                    titleTex="M_R"
                    cellSize={50}
                    enterF={602}
                    highlightRow={activeRow}
                    accentCells={activeRow !== undefined ? [[activeRow, activeRow === 0 ? 1 : activeRow === 1 ? 2 : 0]] : undefined}
                  />

                  <div style={{ marginTop: 48 }}>
                    <Tex math="\odot" size={40} color={LAB.accent} />
                  </div>

                  <BoolMatrix3x3
                    surface="lab"
                    frame={frame}
                    matrix={M_S}
                    titleTex="M_S"
                    cellSize={50}
                    enterF={614}
                    highlightCol={activeCol}
                    goldCells={
                      activeRow === 0
                        ? [[1, 0]]
                        : activeRow === 1
                        ? [[2, 1]]
                        : activeRow === 2
                        ? [[0, 0]]
                        : undefined
                    }
                  />

                  <div style={{ marginTop: 48 }}>
                    <Tex math="=" size={40} color={LAB.muted} />
                  </div>

                  <BoolMatrix3x3
                    surface="lab"
                    frame={frame}
                    matrix={M_ROS}
                    titleTex="M_{R \circ S}"
                    cellSize={50}
                    enterF={626}
                    accentCells={rosAccent}
                    cellRevealFrames={rosRevealFrames}
                  />
                </div>
              )}

              {/* Live Row-by-Row Computation Readout */}
              {frame >= 830 && (
                <div
                  style={{
                    marginTop: 34,
                    padding: '22px 26px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(243, 239, 231, 0.04)',
                    border: `1px solid ${LAB.ruleStrong}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 830, 12)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: activeRow === 0 ? LAB.accent : LAB.muted }}>
                      第 1 行 <Tex math="(0,1,0)" size={26} color={LAB.ink} /> 点 3 列
                    </span>
                    <Tex math="\longrightarrow\;(1,\,0,\,0) \;\Longrightarrow\; \langle 1,1\rangle" size={28} color={activeRow === 0 ? LAB.accent : LAB.ink} />
                  </div>

                  {frame >= 939 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutCubic(prog(frame, 939, 12)),
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: activeRow === 1 ? LAB.accent : LAB.muted }}>
                        第 2 行 <Tex math="(0,0,1)" size={26} color={LAB.ink} /> 点 3 列
                      </span>
                      <Tex math="\longrightarrow\;(0,\,1,\,0) \;\Longrightarrow\; \langle 2,2\rangle" size={28} color={activeRow === 1 ? LAB.accent : LAB.ink} />
                    </div>
                  )}

                  {frame >= 1042 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutCubic(prog(frame, 1042, 12)),
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: activeRow === 2 ? LAB.accent : LAB.muted }}>
                        第 3 行 <Tex math="(1,0,0)" size={26} color={LAB.ink} /> 点 3 列
                      </span>
                      <Tex math="\longrightarrow\;(1,\,0,\,0) \;\Longrightarrow\; \langle 3,1\rangle" size={28} color={activeRow === 2 ? LAB.accent : LAB.ink} />
                    </div>
                  )}

                  {frame >= 1095 && (
                    <div
                      style={{
                        marginTop: 8,
                        paddingTop: 14,
                        borderTop: `1px solid ${LAB.rule}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutCubic(prog(frame, 1095, 12)),
                      }}
                    >
                      <Tex
                        math="R \circ S = \{\langle 1,1\rangle,\; \langle 2,2\rangle,\; \langle 3,1\rangle\}"
                        size={34}
                        color={LAB.accent}
                      />
                      <HandCheck size={36} frame={frame} startF={1102} durF={12} color={LAB.accent} />
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* ================= PHASE B: R^2 and R^-1 Quick Derivatives ================= */
            <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 22 }}>
              {/* Block 1: R^2 = M_R o M_R */}
              <div
                style={{
                  padding: '16px 24px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1px solid ${LAB.ruleStrong}`,
                  opacity: phaseBT,
                  transform: `translateY(${lerp(18, 0, phaseBT).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.gold }}>
                    高频变形 1 · 复合幂 <Tex math="R^2 = R \circ R" size={32} color={LAB.gold} />
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>矩阵自乘</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <BoolMatrix3x3 surface="lab" frame={frame} matrix={M_R} cellSize={40} enterF={1160} titleTex="M_R" />
                  <div style={{ marginTop: 34 }}><Tex math="\odot" size={32} color={LAB.accent} /></div>
                  <BoolMatrix3x3 surface="lab" frame={frame} matrix={M_R} cellSize={40} enterF={1166} titleTex="M_R" />
                  <div style={{ marginTop: 34 }}><Tex math="=" size={32} color={LAB.muted} /></div>
                  <BoolMatrix3x3
                    surface="lab"
                    frame={frame}
                    matrix={M_R2}
                    cellSize={40}
                    enterF={1240}
                    titleTex="M_{R^2}"
                    accentCells={[[0, 2], [1, 0], [2, 1]]}
                  />
                </div>

                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: `1px solid ${LAB.rule}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: easeOutCubic(prog(frame, 1265, 12)),
                  }}
                >
                  <Tex
                    math="R^2 = \{\langle 1,3\rangle,\; \langle 2,1\rangle,\; \langle 3,2\rangle\}"
                    size={32}
                    color={LAB.ink}
                  />
                </div>
              </div>

              {/* Block 2: R^-1 = M_R^T */}
              {frame >= 1368 && (
                <div
                  style={{
                    padding: '16px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(229, 75, 48, 0.075)',
                    border: `1.5px solid rgba(229, 75, 48, 0.42)`,
                    opacity: invT,
                    transform: `translateY(${lerp(18, 0, invT).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.accent }}>
                      高频变形 2 · 逆关系 <Tex math="R^{-1}" size={32} color={LAB.accent} />
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.ink }}>行列互换 = 矩阵转置</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
                    <BoolMatrix3x3
                      surface="lab"
                      frame={frame}
                      matrix={M_R}
                      cellSize={40}
                      enterF={1376}
                      titleTex="M_R"
                      goldCells={[[0, 1], [1, 2], [2, 0]]}
                    />
                    <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <Tex math="\xrightarrow{\;\;\text{转置 } T\;\;}" size={32} color={LAB.accent} />
                      <Tex math="\langle x,y\rangle \mapsto \langle y,x\rangle" size={24} color={LAB.muted} />
                    </div>
                    <BoolMatrix3x3
                      surface="lab"
                      frame={frame}
                      matrix={M_RT}
                      cellSize={40}
                      enterF={1418}
                      titleTex="M_{R^{-1}} = M_R^T"
                      accentCells={[[1, 0], [2, 1], [0, 2]]}
                    />
                  </div>

                  <div
                    style={{
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: `1px solid ${LAB.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: easeOutCubic(prog(frame, 1450, 12)),
                    }}
                  >
                    <Tex
                      math="R^{-1} = \{\langle 2,1\rangle,\; \langle 3,2\rangle,\; \langle 1,3\rangle\}"
                      size={32}
                      color={LAB.accent}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — FIVE PROPERTIES: 矩阵 + 有向图 5 秒扫清五大性质 (local 0..1420f, Warm Paper)
 * ============================================================================ */
const M_R1 = [
  [1, 1, 0],
  [0, 1, 1],
  [0, 0, 0],
];

export const Scene03FiveProps: React.FC<Ep17SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.0, ry: -0.9, rz: 0 },
    { f: 180, scale: 1.01, x: 0, y: 0, rx: 1.2, ry: 0.4, rz: 0 },
    { f: 730, scale: 1.02, x: 0, y: -6, rx: 1.5, ry: -0.4, rz: 0 },
    { f: 1420, scale: 1.01, x: 0, y: -8, rx: 1.4, ry: 0.2, rz: 0 },
  ];

  // Active inspection stage synced with subtitles
  const stage: 'intro' | 'refl' | 'irrefl' | 'sym' | 'antisym' | 'trans' | 'rule' =
    frame < 350
      ? 'intro'
      : frame < 517
      ? 'refl'
      : frame < 731
      ? 'irrefl'
      : frame < 936
      ? 'sym'
      : frame < 1068
      ? 'antisym'
      : frame < 1270
      ? 'trans'
      : 'rule';

  // Synchronize matrix highlights with current property check
  const highlightDiag = stage === 'refl' || stage === 'irrefl';
  const matAccent: CellCoord[] =
    stage === 'irrefl'
      ? [[0, 0], [1, 1]]
      : stage === 'sym'
      ? [[0, 1]]
      : stage === 'trans'
      ? [[0, 1], [1, 2]]
      : [];
  const matDashed: CellCoord[] =
    stage === 'refl'
      ? [[2, 2]]
      : stage === 'sym'
      ? [[1, 0]]
      : stage === 'trans'
      ? [[0, 2]]
      : [];

  // Synchronize digraph highlights with current property check
  const graphEdges: DigraphEdge[] = [
    { from: 0, to: 0, kind: stage === 'irrefl' ? 'accent' : 'base', revealF: 198 },
    { from: 0, to: 1, kind: stage === 'sym' || stage === 'trans' ? 'accent' : 'base', revealF: 224 },
    { from: 1, to: 1, kind: stage === 'irrefl' ? 'accent' : 'base', revealF: 256 },
    { from: 1, to: 2, kind: stage === 'trans' ? 'accent' : 'base', revealF: 288 },
  ];
  if (stage === 'refl') {
    graphEdges.push({ from: 2, to: 2, kind: 'missing', revealF: 448 });
  }
  if (stage === 'sym') {
    graphEdges.push({ from: 1, to: 0, kind: 'missing', revealF: 834 });
  }
  if (stage === 'trans') {
    graphEdges.push({ from: 0, to: 2, kind: 'missing', revealF: 1185 });
  }

  const accentNodes =
    stage === 'refl' ? [2] : stage === 'irrefl' ? [0, 1] : stage === 'trans' ? [0, 1, 2] : [];

  const warnT = easeOutQuart(prog(frame, 652, 14));
  const ironT = easeOutQuart(prog(frame, 1270, 18));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="zoom-dive"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 108,
          }}
        >
          {/* Title & Relation Spec */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
              矩阵 + 有向图 · 5 秒扫清 5 性质
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
              题型 02
            </div>
          </div>
          <div style={{ marginTop: 10, opacity: easeOutCubic(prog(frame, 169, 14)) }}>
            <Tex
              math="A=\{1,2,3\},\quad R_1 = \{\langle 1,1\rangle,\; \langle 1,2\rangle,\; \langle 2,2\rangle,\; \langle 2,3\rangle\}"
              size={28}
              color={PAPER.muted}
            />
          </div>

          {/* Synchronized Matrix + Digraph Inspection Deck */}
          <div
            style={{
              marginTop: 22,
              padding: '20px 26px',
              borderRadius: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.56)',
              border: `1px solid ${PAPER.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              position: 'relative',
            }}
          >
            <BoolMatrix3x3
              surface="paper"
              frame={frame}
              matrix={M_R1}
              titleTex="M_{R_1}"
              cellSize={54}
              enterF={175}
              highlightDiag={highlightDiag}
              accentCells={matAccent}
              dashedCells={matDashed}
            />

            <div style={{ width: 1.5, height: 220, backgroundColor: PAPER.rule }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: PAPER.muted, marginBottom: 4 }}>
                关系有向图
              </div>
              <Digraph3
                surface="paper"
                frame={frame}
                nodes={['1', '2', '3']}
                edges={graphEdges}
                layout="triangle"
                width={340}
                height={240}
                nodeRadius={25}
                accentNodes={accentNodes}
                idPrefix="ep17-s03"
              />
            </div>

            {/* Inline Callout for 不自反 ≠ 反自反 */}
            {stage === 'irrefl' && frame >= 650 && (
              <div
                style={{
                  position: 'absolute',
                  right: 22,
                  top: 16,
                  padding: '8px 16px',
                  borderRadius: 8,
                  backgroundColor: PAPER.accent,
                  color: '#FAF8F3',
                  fontFamily: FONT_SANS,
                  fontSize: 23,
                  fontWeight: 700,
                  opacity: warnT,
                  transform: `translateY(${lerp(8, 0, warnT).toFixed(1)}px)`,
                }}
              >
                注意：不自反 ≠ 反自反！
              </div>
            )}

            {/* Inline Callout for Anti-symmetric PASS */}
            {stage === 'antisym' && frame >= 980 && (
              <div
                style={{
                  position: 'absolute',
                  right: 22,
                  top: 16,
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: `2px solid ${PAPER.ink}`,
                  backgroundColor: PAPER.card,
                  color: PAPER.ink,
                  fontFamily: FONT_SANS,
                  fontSize: 23,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>全单向 · 无双向箭头</span>
                <HandCheck size={24} frame={frame} startF={995} durF={10} color={PAPER.accent} />
              </div>
            )}
          </div>

          {/* 5-Property Inspection Checklist */}
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <PropCheckRow
              frame={frame}
              enterF={348}
              active={stage === 'refl'}
              name="自反"
              ruleText="主对角线全为 1"
              verdict="no"
              counterTex="\text{缺 }\langle 3,3\rangle"
              verdictF={450}
            />
            <PropCheckRow
              frame={frame}
              enterF={515}
              active={stage === 'irrefl'}
              name="反自反"
              ruleText="主对角线全为 0"
              verdict="no"
              counterTex="\text{有 }\langle 1,1\rangle"
              verdictF={585}
            />
            <PropCheckRow
              frame={frame}
              enterF={728}
              active={stage === 'sym'}
              name="对称"
              ruleText="沿对角线镜像相等"
              verdict="no"
              counterTex="\langle 1,2\rangle \in R_1,\; \langle 2,1\rangle \notin R_1"
              verdictF={834}
            />
            <PropCheckRow
              frame={frame}
              enterF={934}
              active={stage === 'antisym'}
              name="反对称"
              ruleText="非对角无双向箭头"
              verdict="yes"
              counterTex="\text{全单向}"
              verdictF={1015}
            />
            <PropCheckRow
              frame={frame}
              enterF={1066}
              active={stage === 'trans'}
              name="传递"
              ruleText="2 步通路必有 1 步捷径"
              verdict="no"
              counterTex="1\!\to\!2\!\to\!3 \text{ 缺 }\langle 1,3\rangle"
              verdictF={1188}
            />
          </div>

          {/* Exam Iron Law Banner */}
          {frame >= 1265 && (
            <div
              style={{
                position: 'relative',
                marginTop: 26,
                padding: '20px 26px',
                borderLeft: `6px solid ${PAPER.accent}`,
                backgroundColor: 'rgba(217, 68, 41, 0.08)',
                borderRadius: '0 10px 10px 0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: ironT,
                transform: `translateY(${lerp(14, 0, ironT).toFixed(1)}px)`,
              }}
            >
              <HighlightSweep
                frame={frame}
                startF={1282}
                durF={20}
                color="rgba(244, 226, 166, 0.55)"
                style={{ left: 20, top: 14, width: 580, height: 42, zIndex: 0 }}
              />
              <div style={{ position: 'relative', zIndex: 1, fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: PAPER.ink }}>
                考场保分铁律：凡判「<span style={{ color: PAPER.accent }}>否</span>」必须写具体反例有序对！
              </div>
              <HandOval
                width={94}
                height={52}
                frame={frame}
                startF={1300}
                durF={18}
                color={PAPER.accent}
                strokeWidth={3.6}
                style={{ position: 'absolute', left: 318, top: 10 }}
              />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
