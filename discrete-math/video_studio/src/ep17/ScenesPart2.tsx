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
  HandStrike,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Ep17SceneProps } from './ScenesPart1';
import { BoolMatrix3x3, Digraph3, DigraphEdge } from './RelationMatrixPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — s(t(R)) vs t(s(R)): 三点折线现场翻车对比 (local 0..1420f, Obsidian Lab)
 * ============================================================================ */
const M_ST = [
  [0, 1, 0],
  [1, 0, 1],
  [0, 1, 0],
];
const M_TS = [
  [1, 1, 1],
  [1, 1, 1],
  [1, 1, 1],
];

export const Scene04StVsTs: React.FC<Ep17SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 180, scale: 1.01, x: 0, y: 0, rx: 1.4, ry: 0.4, rz: 0 },
    { f: 620, scale: 1.03, x: 10, y: -6, rx: 1.6, ry: -0.5, rz: 0 },
    { f: 960, scale: 1.03, x: -10, y: -6, rx: 1.6, ry: 0.5, rz: 0 },
    { f: 1220, scale: 1.01, x: 0, y: 0, rx: 1.3, ry: 0, rz: 0 },
    { f: 1420, scale: 1.02, x: 0, y: -6, rx: 1.4, ry: 0, rz: 0 },
  ];

  // Left graph: s(t(R))
  const leftEdges: DigraphEdge[] = [
    { from: 0, to: 1, kind: frame >= 643 ? 'accent' : 'base', revealF: 387 },
    { from: 2, to: 1, kind: 'base', revealF: 387 },
    // Symmetric reverse edges added at f=515
    { from: 1, to: 0, kind: 'gold', revealF: 515 },
    { from: 1, to: 2, kind: frame >= 643 ? 'accent' : 'gold', revealF: 525 },
  ];
  if (frame >= 643) {
    leftEdges.push({ from: 0, to: 2, kind: 'missing', revealF: 655 });
  }

  // Right graph: t(s(R))
  const rightEdges: DigraphEdge[] = [
    { from: 0, to: 1, kind: 'base', revealF: 824 },
    { from: 2, to: 1, kind: 'base', revealF: 824 },
    { from: 1, to: 0, kind: 'gold', revealF: 842 },
    { from: 1, to: 2, kind: 'gold', revealF: 854 },
    // Transitive closure adds a<->c and 3 self-loops at f=970
    { from: 0, to: 2, kind: 'accent', revealF: 970 },
    { from: 2, to: 0, kind: 'accent', revealF: 985 },
    { from: 0, to: 0, kind: 'accent', revealF: 1005 },
    { from: 1, to: 1, kind: 'accent', revealF: 1018 },
    { from: 2, to: 2, kind: 'accent', revealF: 1030 },
  ];

  const baseT = easeOutQuart(prog(frame, 163, 16));
  const leftT = easeOutQuart(prog(frame, 387, 18));
  const rightT = easeOutQuart(prog(frame, 824, 18));
  const conclT = easeOutQuart(prog(frame, 1133, 18));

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
            top: 108,
          }}
        >
          {/* Header & Core Question */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                题型 03
              </span>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
                复合闭包必考坑
              </span>
            </div>
            <div style={{ position: 'relative', display: 'inline-block', padding: '0 8px' }}>
              <Tex math="s(t(R)) \;\stackrel{?}{=}\; t(s(R))" size={36} color={LAB.gold} />
              {frame >= 1238 && (
                <HandStrike
                  width={310}
                  height={44}
                  frame={frame}
                  startF={1242}
                  durF={14}
                  color={LAB.accent}
                  strokeWidth={4.5}
                />
              )}
            </div>
          </div>

          {/* Original 3-node V-path R */}
          <div
            style={{
              marginTop: 22,
              padding: '16px 24px',
              borderRadius: 10,
              backgroundColor: 'rgba(243, 239, 231, 0.045)',
              border: `1px solid ${LAB.rule}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: baseT,
              transform: `translateY(${lerp(12, 0, baseT).toFixed(1)}px)`,
            }}
          >
            <div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted, marginBottom: 6 }}>
                最简 3 点折线反例
              </div>
              <Tex
                math="A = \{a,b,c\},\quad R = \{\langle a,b\rangle,\; \langle c,b\rangle\}"
                size={29}
                color={LAB.ink}
              />
            </div>
            <Digraph3
              surface="lab"
              frame={frame}
              nodes={['a', 'b', 'c']}
              edges={[
                { from: 0, to: 1, kind: 'gold', revealF: 284 },
                { from: 2, to: 1, kind: 'gold', revealF: 315 },
              ]}
              layout="line"
              width={250}
              height={92}
              nodeRadius={19}
              idPrefix="ep17-s04-base"
            />
          </div>

          {/* Side-by-Side Comparison Lab: Left s(t(R)) vs Right t(s(R)) */}
          <div
            style={{
              marginTop: 26,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 24,
            }}
          >
            {/* LEFT COLUMN: s(t(R)) */}
            <div
              style={{
                padding: '22px 20px',
                borderRadius: 12,
                backgroundColor: 'rgba(243, 239, 231, 0.035)',
                border:
                  frame >= 610
                    ? `1.5px solid rgba(229, 75, 48, 0.55)`
                    : `1px solid ${LAB.ruleStrong}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: leftT,
                transform: `translateY(${lerp(16, 0, leftT).toFixed(1)}px)`,
              }}
            >
              <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Tex math="s(t(R))" size={38} color={LAB.accent} />
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>先传递，再对称</span>
              </div>

              <div
                style={{
                  width: '100%',
                  marginTop: 14,
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  color: LAB.muted,
                  lineHeight: 1.5,
                }}
              >
                <div>
                  ① <Tex math="t(R) = R" size={23} color={LAB.ink} />（无 2 步通路，不变）
                </div>
                {frame >= 515 && (
                  <div style={{ marginTop: 4, color: LAB.gold }}>
                    ② 补反边 → 仅得 <strong>4 对</strong>
                  </div>
                )}
              </div>

              {/* Left Digraph */}
              <div style={{ marginTop: 8 }}>
                <Digraph3
                  surface="lab"
                  frame={frame}
                  nodes={['a', 'b', 'c']}
                  edges={leftEdges}
                  layout="line"
                  width={390}
                  height={200}
                  nodeRadius={22}
                  accentNodes={frame >= 643 ? [0, 2] : []}
                  idPrefix="ep17-s04-left"
                />
              </div>

              {/* Mini Matrix for s(t(R)) */}
              {frame >= 540 && (
                <div style={{ marginTop: 4 }}>
                  <BoolMatrix3x3
                    surface="lab"
                    frame={frame}
                    matrix={M_ST}
                    labels={['a', 'b', 'c']}
                    cellSize={38}
                    enterF={540}
                    goldCells={[[1, 0], [1, 2]]}
                    dashedCells={frame >= 643 ? [[0, 2]] : undefined}
                  />
                </div>
              )}

              {/* Crash Callout */}
              {frame >= 610 && (
                <div
                  style={{
                    width: '100%',
                    marginTop: 16,
                    padding: '12px 14px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(229, 75, 48, 0.14)',
                    borderLeft: `4px solid ${LAB.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    opacity: easeOutCubic(prog(frame, 614, 12)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.ink, lineHeight: 1.38 }}>
                    <div>
                      <Tex math="a \!\to\! b \!\to\! c" size={23} color={LAB.accent} /> 缺{' '}
                      <Tex math="\langle a,c\rangle" size={23} color={LAB.accent} />
                    </div>
                    <div style={{ color: LAB.accent, fontWeight: 700, marginTop: 2 }}>
                      对称破坏了传递性！
                    </div>
                  </div>
                  <HandCross size={30} frame={frame} startF={622} durF={10} color={LAB.accent} />
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: t(s(R)) */}
            <div
              style={{
                padding: '22px 20px',
                borderRadius: 12,
                backgroundColor: 'rgba(243, 239, 231, 0.035)',
                border:
                  frame >= 970
                    ? `1.5px solid rgba(215, 179, 108, 0.58)`
                    : `1px solid ${LAB.ruleStrong}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: rightT,
                transform: `translateY(${lerp(16, 0, rightT).toFixed(1)}px)`,
              }}
            >
              <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Tex math="t(s(R))" size={38} color={LAB.gold} />
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>先对称，再传递</span>
              </div>

              <div
                style={{
                  width: '100%',
                  marginTop: 14,
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  color: LAB.muted,
                  lineHeight: 1.5,
                }}
              >
                <div>
                  ① <Tex math="s(R)" size={23} color={LAB.gold} />：双向链{' '}
                  <Tex math="a \leftrightarrow b \leftrightarrow c" size={22} color={LAB.ink} />
                </div>
                {frame >= 923 && (
                  <div style={{ marginTop: 4, color: LAB.accent }}>
                    ② 传递封口 → 占满 <strong>全部 9 对</strong>
                  </div>
                )}
              </div>

              {/* Right Digraph */}
              <div style={{ marginTop: 8 }}>
                <Digraph3
                  surface="lab"
                  frame={frame}
                  nodes={['a', 'b', 'c']}
                  edges={rightEdges}
                  layout="line"
                  width={390}
                  height={200}
                  nodeRadius={22}
                  idPrefix="ep17-s04-right"
                />
              </div>

              {/* Mini Matrix for t(s(R)) */}
              {frame >= 970 && (
                <div style={{ marginTop: 4 }}>
                  <BoolMatrix3x3
                    surface="lab"
                    frame={frame}
                    matrix={M_TS}
                    labels={['a', 'b', 'c']}
                    cellSize={38}
                    enterF={975}
                    accentCells={[[0, 0], [1, 1], [2, 2], [0, 2], [2, 0]]}
                  />
                </div>
              )}

              {/* Success Callout */}
              {frame >= 1045 && (
                <div
                  style={{
                    width: '100%',
                    marginTop: 16,
                    padding: '12px 14px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(215, 179, 108, 0.14)',
                    borderLeft: `4px solid ${LAB.gold}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    opacity: easeOutCubic(prog(frame, 1048, 12)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.ink, lineHeight: 1.38 }}>
                    <div>
                      补齐 <Tex math="a \leftrightarrow c" size={23} color={LAB.gold} /> 与 3 自环
                    </div>
                    <div style={{ color: LAB.gold, fontWeight: 700, marginTop: 2 }}>
                      自反 · 对称 · 传递全满足
                    </div>
                  </div>
                  <HandCheck size={30} frame={frame} startF={1055} durF={10} color={LAB.gold} />
                </div>
              )}
            </div>
          </div>

          {/* Bottom Verdict Banner */}
          {frame >= 1130 && (
            <div
              style={{
                marginTop: 28,
                padding: '20px 28px',
                borderRadius: 12,
                backgroundColor: 'rgba(229, 75, 48, 0.10)',
                border: `1.5px solid ${LAB.accent}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: conclT,
                transform: `translateY(${lerp(16, 0, conclT).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: LAB.gold }}>
                4 对 <span style={{ color: LAB.muted, fontSize: 24 }}>vs</span> 9 对
              </div>
              <Tex math="s(t(R)) \;\subsetneq\; t(s(R))" size={42} color={LAB.accent} />
              <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
                一般不等！
              </div>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — MIN EQUIV CLOSURE: 最小等价关系黄金顺序 (local 0..710f, Warm Paper)
 * ============================================================================ */
export const Scene05MinEquiv: React.FC<Ep17SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.0, ry: -0.8, rz: 0 },
    { f: 220, scale: 1.01, x: 0, y: 0, rx: 1.4, ry: 0.4, rz: 0 },
    { f: 710, scale: 1.01, x: 0, y: -4, rx: 1.3, ry: 0, rz: 0 },
  ];

  const steps = [
    {
      num: '01',
      title: '先自反闭包',
      sym: 'r(R) = R \\cup I_A',
      desc: '先把每个顶点的自环全部补齐，防止孤立点漏网。',
      enterF: 160,
    },
    {
      num: '02',
      title: '再对称闭包',
      sym: 's(\\cdot) = (\\cdot) \\cup (\\cdot)^{-1}',
      desc: '把所有单向箭头统一补成双向无向连通边。',
      enterF: 257,
    },
    {
      num: '03',
      title: '最后传递封口',
      sym: 't(\\cdot) = (\\cdot)^+',
      desc: '把每个连通块彻底焊死成等价类，绝不再被破坏！',
      enterF: 347,
    },
  ];

  const formulaT = easeOutQuart(prog(frame, 436, 18));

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
            top: 150,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 700, color: PAPER.ink }}>
            最小等价关系 · 黄金顺序
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={510} frame={frame} startF={14} durF={20} />
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: FONT_SANS,
              fontSize: 28,
              color: PAPER.muted,
              opacity: easeOutCubic(prog(frame, 41, 14)),
            }}
          >
            求包含 <Tex math="R" size={28} color={PAPER.accent} /> 的最小等价关系，死守这 3 步顺序
          </div>

          {/* 3-Step Pipeline */}
          <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 36 }}>
            {steps.map((st, idx) => {
              const t = easeOutQuart(prog(frame, st.enterF, 16));
              const isLast = idx === 2;
              return (
                <div
                  key={st.num}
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
                      fontSize: 44,
                      fontWeight: 700,
                      color: PAPER.accent,
                      lineHeight: 1.08,
                      width: 64,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span
                          style={{
                            fontFamily: FONT_SERIF,
                            fontSize: 42,
                            fontWeight: 700,
                            color: isLast ? PAPER.accent : PAPER.ink,
                          }}
                        >
                          {st.title}
                        </span>
                        <HandCheck size={32} frame={frame} startF={st.enterF + 14} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.sym} size={27} color={PAPER.muted} />
                    </div>
                    <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.48 }}>
                      {st.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Golden Formula Box */}
          {frame >= 434 && (
            <div
              style={{
                marginTop: 44,
                padding: '30px 34px',
                borderRadius: 12,
                backgroundColor: 'rgba(255, 255, 255, 0.68)',
                border: `1.5px solid ${PAPER.ruleStrong}`,
                borderLeft: `7px solid ${PAPER.accent}`,
                opacity: formulaT,
                transform: `translateY(${lerp(18, 0, formulaT).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
                  最小等价闭包 =
                </span>
                <span style={{ position: 'relative', display: 'inline-block', padding: '4px 12px' }}>
                  <Tex math="t\!\left(s\!\left(r(R)\right)\right)" size={52} color={PAPER.accent} />
                  <HandOval
                    width={64}
                    height={68}
                    frame={frame}
                    startF={588}
                    durF={18}
                    color={PAPER.accent}
                    strokeWidth={4}
                    style={{ position: 'absolute', left: -6, top: -6 }}
                  />
                </span>
              </div>

              {frame >= 501 && (
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 14,
                    borderTop: `1px solid ${PAPER.rule}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 501, 14)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>
                    无孤立点时：<Tex math="t(s(r(R))) = t(s(R))" size={26} color={PAPER.ink} />
                  </span>
                  {frame >= 588 && (
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 26,
                        fontWeight: 700,
                        color: PAPER.accent,
                        opacity: easeOutCubic(prog(frame, 588, 12)),
                      }}
                    >
                      传递永远放最后！
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — QUIZ HOLD: 结尾阶梯 3 题 (local 0..670f, FREEZE_LOCAL = 605 -> 65f hold)
 * Safe zone: left: 76, right: 110, top: 138..1120
 * Last subtitle ends at local 590 (fade out finishes at 595 < 605)
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep17SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 605;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.0, ry: -0.9, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.6, ry: 0, rz: 0 },
    { f: 440, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      body: (
        <>
          若某 3 元集关系矩阵的主对角线为{' '}
          <Tex math="[1,\; 0,\; 1]" size={32} color={PAPER.accent} />
          ，直接判断它是否为自反关系？是否为反自反关系？
        </>
      ),
      enterF: 102,
    },
    {
      idx: '02',
      tag: '左复合方向检验',
      body: (
        <>
          设 <Tex math="R = \{\langle 1,2\rangle\},\; S = \{\langle 2,3\rangle\}" size={32} color={PAPER.ink} />
          ，按左复合约定分别写出{' '}
          <Tex math="R \circ S" size={32} color={PAPER.accent} /> 与{' '}
          <Tex math="S \circ R" size={32} color={PAPER.accent} />。
        </>
      ),
      enterF: 222,
    },
    {
      idx: '03',
      tag: '复合闭包实战',
      body: (
        <>
          设 <Tex math="A=\{1,2,3\},\; R=\{\langle 1,2\rangle, \langle 1,3\rangle\}" size={31} color={PAPER.ink} />
          ，判断 <Tex math="s(t(R)) = t(s(R))" size={31} color={PAPER.accent} /> 是否成立，并指出哪一个是包含{' '}
          <Tex math="R" size={31} color={PAPER.ink} /> 的最小等价关系。
        </>
      ),
      enterF: 377,
    },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={f}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="cut"
        freezeFrame={FREEZE_LOCAL}
        breathIntensity={f >= 480 ? 0 : 0.7}
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: 110,
            top: 138,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: PAPER.ink }}>
            截屏自测 · 3 道阶梯题
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={460} frame={f} startF={18} durF={20} />
          </div>

          <div style={{ marginTop: 42, display: 'flex', flexDirection: 'column', gap: 32 }}>
            {quizzes.map((q) => {
              const t = easeOutQuart(prog(f, q.enterF, 18));
              return (
                <div
                  key={q.idx}
                  style={{
                    paddingBottom: 26,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 31, fontWeight: 700, color: PAPER.accent }}>
                      {q.idx}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                      {q.tag}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_SERIF,
                      fontSize: 31,
                      fontWeight: 600,
                      color: PAPER.ink,
                      lineHeight: 1.54,
                    }}
                  >
                    {q.body}
                  </div>
                </div>
              );
            })}
          </div>

          {f >= 496 && (
            <div
              style={{
                marginTop: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 500, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                关系左复合 · 性质 · 闭包
              </div>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle
        frame={f}
        subtitles={subtitles}
        surface="paper"
        freezeFrame={FREEZE_LOCAL}
      />
    </div>
  );
};
