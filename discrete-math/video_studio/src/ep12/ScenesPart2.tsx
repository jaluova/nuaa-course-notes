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
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  Bipartite4x4Graph,
  BipartiteEdgeSpec,
  BipartiteNodeSpec,
  CORE_4X4_EDGES,
  HallCounterexampleGraph,
  Quiz1MiniGraph,
} from './BipartitePrimitives';
import { Ep12SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — SYMMETRIC DIFFERENCE FLIP (Obsidian Lab, 0..1190f)
 * M' = M \oplus E(P): Live flip of augmenting path edges -> Complete Matching
 * ============================================================================ */
export const Scene04SymDiff: React.FC<Ep12SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: 1.2, rz: 0 },
    { f: 220, scale: 1.02, x: 0, y: 0, rx: 1.4, ry: -0.6, rz: 0 },
    { f: 620, scale: 1.03, x: 0, y: -4, rx: 1.4, ry: 0.6, rz: 0 },
    { f: 1140, scale: 1.01, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
  ];

  const rule1T = easeOutQuart(prog(frame, 215, 18));
  const rule2T = easeOutQuart(prog(frame, 598, 18));
  const countT = easeOutQuart(prog(frame, 715, 18));
  const setT = easeOutCubic(prog(frame, 815, 18));
  const examT = easeOutQuart(prog(frame, 916, 18));

  const edges: BipartiteEdgeSpec[] = CORE_4X4_EDGES.map((e) => {
    const base: BipartiteEdgeSpec = { ...e };
    if (e.id === 'x1-y1' || e.id === 'x3-y3') {
      base.flip = { startF: 312, durF: 32, toMatched: false };
    } else if (e.id === 'x4-y1' || e.id === 'x1-y3' || e.id === 'x3-y4') {
      base.flip = { startF: 448, durF: 36, toMatched: true };
    } else if (e.id === 'x2-y2') {
      base.keepHighlightF = 602;
    } else {
      base.dimAfterF = 215;
    }
    return base;
  });

  const nodes: BipartiteNodeSpec[] = [
    {
      id: 'x1',
      labelTex: 'x_1',
      goldAfterF: 960,
      popAtF: 465,
      sideNote: frame >= 312 && frame < 448 ? '踢出 (x₁,y₁)' : undefined,
      sideColor: LAB.muted,
      sideStartF: 312,
    },
    {
      id: 'x2',
      labelTex: 'x_2',
      goldAfterF: 602,
      popAtF: 602,
      sideNote: frame >= 602 ? '原封保留 ✓' : undefined,
      sideColor: LAB.gold,
      sideStartF: 602,
    },
    {
      id: 'x3',
      labelTex: 'x_3',
      goldAfterF: 960,
      popAtF: 485,
      sideNote: frame >= 312 && frame < 448 ? '踢出 (x₃,y₃)' : undefined,
      sideColor: LAB.muted,
      sideStartF: 335,
    },
    {
      id: 'x4',
      labelTex: 'x_4',
      accentAfterF: 448,
      goldAfterF: 960,
      popAtF: 448,
      sideNote: frame >= 448 ? '新纳入 ✓' : undefined,
      sideColor: LAB.accent,
      sideStartF: 448,
    },
    { id: 'y1', labelTex: 'y_1', accentAfterF: 448, popAtF: 448 },
    { id: 'y2', labelTex: 'y_2', goldAfterF: 602, popAtF: 602 },
    { id: 'y3', labelTex: 'y_3', accentAfterF: 465, popAtF: 465 },
    { id: 'y4', labelTex: 'y_4', accentAfterF: 485, popAtF: 485 },
  ];

  const countPop = anticipatePop(frame, 755, 16, {
    alreadyVisible: true,
    dipScale: 0.94,
    overshootScale: 1.08,
    crouchY: 2,
  });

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
            top: 96,
          }}
        >
          {/* Header + Symmetric Difference Formula */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
              魔法翻边 · 对称差
            </div>
            <div
              style={{
                padding: '8px 20px',
                borderRadius: 10,
                backgroundColor: LAB.bgSurface,
                border: `1.5px solid ${LAB.accent}`,
              }}
            >
              <Tex math="M' = M \oplus E(P)" size={36} color={LAB.accent} />
            </div>
          </div>

          {/* Two-Rule Flip Formula Bar */}
          <div style={{ marginTop: 22, display: 'flex', gap: 18 }}>
            <div
              style={{
                flex: 1.25,
                padding: '14px 20px',
                backgroundColor: LAB.bgSurface,
                border: `1.5px solid ${frame >= 215 && frame < 598 ? LAB.accent : LAB.rule}`,
                borderRadius: 10,
                opacity: rule1T,
                transform: `translateY(${lerp(12, 0, rule1T).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: LAB.accent }}>
                在路径 <Tex math="P" size={23} color={LAB.accent} /> 上：红灰互换
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 21, color: LAB.muted }}>
                踢掉 <span style={{ color: LAB.ink, fontWeight: 700 }}>2</span> 条原红边，纳入{' '}
                <span style={{ color: LAB.accent, fontWeight: 700 }}>3</span> 条原灰边
              </div>
            </div>

            <div
              style={{
                flex: 0.95,
                padding: '14px 20px',
                backgroundColor: LAB.bgSurface,
                border: `1.5px solid ${frame >= 598 && frame < 715 ? LAB.gold : LAB.rule}`,
                borderRadius: 10,
                opacity: rule2T,
                transform: `translateY(${lerp(12, 0, rule2T).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: LAB.gold }}>
                不在 <Tex math="P" size={23} color={LAB.gold} /> 上：原封不动
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 21, color: LAB.muted }}>
                保留 <Tex math="(x_2, y_2)" size={21} color={LAB.gold} />
              </div>
            </div>
          </div>

          {/* 4x4 Graph in Obsidian Lab performing Live Flip */}
          <div style={{ marginTop: 18 }}>
            <Bipartite4x4Graph
              surface="lab"
              frame={frame}
              width={928}
              height={464}
              leftX={248}
              rightX={680}
              rowYs={[84, 192, 300, 408]}
              edges={edges}
              nodes={nodes}
              leftHeaderTex="V_1"
              leftHeaderSub={frame >= 960 ? '全 4 点已饱和 ✓' : undefined}
              rightHeaderTex="V_2"
              enterStartF={10}
            />
          </div>

          {/* Matching Cardinality Rollout & Full Set */}
          <div
            style={{
              marginTop: 16,
              padding: '20px 26px',
              backgroundColor: LAB.bgSurface,
              border: `1px solid ${LAB.ruleStrong}`,
              borderRadius: 12,
              opacity: countT,
              transform: `translateY(${lerp(14, 0, countT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                transform: `scale(${countPop.scale.toFixed(4)})`,
              }}
            >
              <Tex
                math="|M| = 3 \;\longrightarrow\; |M'| = 3 - 2 + 3 = 4 = |V_1|"
                size={36}
                color={LAB.ink}
              />
            </div>

            {setT > 0.01 && (
              <div
                style={{
                  marginTop: 16,
                  paddingTop: 14,
                  borderTop: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  justifyContent: 'center',
                  opacity: setT,
                }}
              >
                <Tex
                  math="M' = \{(x_4,y_1),\; (x_2,y_2),\; (x_1,y_3),\; (x_3,y_4)\}"
                  size={31}
                  color={LAB.gold}
                />
              </div>
            )}
          </div>

          {/* Exam Template Mandatory Sentence */}
          {examT > 0.01 && (
            <div
              style={{
                marginTop: 18,
                padding: '18px 26px',
                borderLeft: `6px solid ${LAB.accent}`,
                backgroundColor: 'rgba(229, 75, 48, 0.14)',
                borderRadius: '0 12px 12px 0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: examT,
                transform: `translateY(${lerp(16, 0, examT).toFixed(1)}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: LAB.accent }}>
                  考场必答一句
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: LAB.ink }}>
                  <Tex math="M'" size={30} color={LAB.gold} /> 饱和了{' '}
                  <Tex math="V_1" size={30} color={LAB.gold} /> 全部 4 点{' '}
                  <Tex math="\implies" size={28} color={LAB.accent} /> 完备匹配（也是最大匹配）
                </div>
              </div>
              <HandCheck size={42} frame={frame} startF={1060} durF={14} color={LAB.gold} />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — HALL CONDITION VS t-CONDITION (Warm Paper, 0..1620f)
 * Part A: Why t-condition fails on G (sufficient, NOT necessary)
 * Part B: Hall's condition (necessary & sufficient) + positive + counterexample
 * ============================================================================ */
export const Scene05HallVsT: React.FC<Ep12SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.0, ry: -1.0, rz: 0 },
    { f: 240, scale: 1.02, x: 0, y: 6, rx: 1.2, ry: 0.6, rz: 0 },
    { f: 760, scale: 1.02, x: 0, y: -6, rx: 1.2, ry: -0.6, rz: 0 },
    { f: 1320, scale: 1.03, x: 0, y: -10, rx: 1.4, ry: 0.6, rz: 0 },
    { f: 1580, scale: 1.01, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
  ];

  const tBoxT = easeOutQuart(prog(frame, 128, 18));
  const tDegT = easeOutCubic(prog(frame, 402, 18));
  const tWarnT = easeOutQuart(prog(frame, 568, 18));

  const hallBoxT = easeOutQuart(prog(frame, 750, 18));
  const hallPlainT = easeOutCubic(prog(frame, 822, 18));
  const posT = easeOutQuart(prog(frame, 998, 18));
  const counterT = easeOutQuart(prog(frame, 1235, 18));
  const failVerdictT = easeOutCubic(prog(frame, 1455, 18));

  // Gently soften Block A once Hall becomes hero so hierarchy stays crisp
  const blockADim = frame >= 760 ? lerp(1, 0.72, easeOutCubic(prog(frame, 760, 24))) : 1;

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
            top: 90,
          }}
        >
          {/* Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
              必考辨析：Hall 条件 vs <Tex math="t" size={50} color={PAPER.accent} /> 条件
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
              题型 03
            </div>
          </div>
          <div style={{ marginTop: 6 }}>
            <HandUnderline width={520} frame={frame} startF={14} durF={18} />
          </div>

          {/* BLOCK A: t-Condition Autopsy on G */}
          <div
            style={{
              marginTop: 22,
              padding: '20px 26px',
              backgroundColor: 'rgba(255,255,255,0.62)',
              border: `1.5px solid ${PAPER.ruleStrong}`,
              borderRadius: 12,
              opacity: tBoxT * blockADim,
              transform: `translateY(${lerp(16, 0, tBoxT).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
                ① <Tex math="t" size={32} color={PAPER.ink} /> 条件（仅充分，不必要）
              </div>
              <Tex
                math="\min_{V_1} d(x) \ge t \ge \max_{V_2} d(y)"
                size={27}
                color={PAPER.muted}
              />
            </div>

            {tDegT > 0.01 && (
              <div
                style={{
                  marginTop: 16,
                  padding: '12px 18px',
                  backgroundColor: PAPER.mat,
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: tDegT,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                    图 <Tex math="G" size={23} color={PAPER.ink} /> 左最小：
                    <Tex math="d(x_4)=1" size={26} color={PAPER.accent} />
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                    右最大：<Tex math="d(y_1)=3" size={26} color={PAPER.accent} />
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Tex math="1 \ge t \ge 3" size={26} color={PAPER.crossRed} />
                  <HandCross size={30} frame={frame} startF={490} durF={12} color={PAPER.crossRed} />
                </div>
              </div>
            )}

            {tWarnT > 0.01 && (
              <div
                style={{
                  marginTop: 14,
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  fontWeight: 700,
                  color: PAPER.accent,
                  opacity: tWarnT,
                }}
              >
                避坑：不满足 <Tex math="t" size={24} color={PAPER.accent} /> 条件{' '}
                <Tex math="\neq" size={24} color={PAPER.accent} /> 无完备匹配（刚才的{' '}
                <Tex math="G" size={24} color={PAPER.accent} /> 就有完备匹配！）
              </div>
            )}
          </div>

          {/* BLOCK B: Hall's Marriage Condition (Necessary & Sufficient) */}
          {hallBoxT > 0.01 && (
            <div
              style={{
                marginTop: 22,
                padding: '22px 26px',
                backgroundColor: 'rgba(255,255,255,0.74)',
                border: `2px solid ${PAPER.accent}`,
                borderRadius: 14,
                opacity: hallBoxT,
                transform: `translateY(${lerp(20, 0, hallBoxT).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                  ② Hall 条件（充要条件）
                </div>
                <Tex math="\forall A \subseteq V_1,\;\; |N(A)| \ge |A|" size={32} color={PAPER.accent} />
              </div>

              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  color: PAPER.muted,
                  opacity: hallPlainT,
                }}
              >
                人话：任意挑 <Tex math="k" size={24} color={PAPER.ink} /> 个人，他们合起来的候选岗位数不能少于{' '}
                <Tex math="k" size={24} color={PAPER.ink} /> 个
              </div>

              {/* Positive Deduction Strip */}
              {posT > 0.01 && (
                <div
                  style={{
                    marginTop: 16,
                    padding: '12px 18px',
                    backgroundColor: 'rgba(23,23,23,0.04)',
                    borderLeft: `4px solid ${PAPER.ink}`,
                    borderRadius: '0 8px 8px 0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: posT,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.ink }}>
                    正面秒杀：图 <Tex math="G" size={24} color={PAPER.ink} /> 已有完备匹配{' '}
                    <Tex math="M'" size={24} color={PAPER.accent} />{' '}
                    <Tex math="\iff" size={24} color={PAPER.accent} /> 必满足 Hall 条件
                  </div>
                  <HandCheck size={32} frame={frame} startF={1175} durF={12} />
                </div>
              )}

              {/* Counterexample Showcase: 3 people -> only 2 jobs */}
              {counterT > 0.01 && (
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 16,
                    borderTop: `1px solid ${PAPER.rule}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    opacity: counterT,
                  }}
                >
                  <HallCounterexampleGraph
                    frame={frame}
                    revealF={1235}
                    highlightFailF={1310}
                  />

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 29,
                        fontWeight: 700,
                        color: PAPER.ink,
                      }}
                    >
                      反例 · 抓「人多坑少」
                    </div>
                    <Tex math="A = \{x_1, x_2, x_3\}" size={27} color={PAPER.ink} />
                    <Tex math="N(A) = \{y_1, y_2\}" size={27} color={PAPER.accent} />

                    {failVerdictT > 0.01 && (
                      <div
                        style={{
                          marginTop: 4,
                          padding: '12px 14px',
                          backgroundColor: 'rgba(217, 68, 41, 0.12)',
                          borderRadius: 10,
                          opacity: failVerdictT,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Tex math="|N(A)| = 2 < 3 = |A|" size={26} color={PAPER.accent} />
                        </div>
                        <div
                          style={{
                            marginTop: 8,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            fontFamily: FONT_SANS,
                            fontSize: 23,
                            fontWeight: 700,
                            color: PAPER.accent,
                          }}
                        >
                          <HandCross size={26} frame={frame} startF={1542} durF={12} />
                          <span>违背 Hall · 绝无完备匹配</span>
                        </div>
                      </div>
                    )}
                  </div>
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
 * SCENE 06 — QUIZ HOLD (Warm Paper, 0..600f, FREEZE_LOCAL = 535 -> 65f hold)
 * Strictly inside safe zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep12SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 535;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.03, x: 0, y: 14, rx: 1.8, ry: -0.8, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.6, ry: 0, rz: 0 },
    { f: 380, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const q1T = easeOutQuart(prog(f, 78, 18));
  const q2T = easeOutQuart(prog(f, 188, 18));
  const q3T = easeOutQuart(prog(f, 270, 18));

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
        breathIntensity={f >= 360 ? 0 : 0.7}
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
            <HandUnderline width={455} frame={f} startF={18} durF={18} />
          </div>

          <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 28 }}>
            {/* Quiz 1: 10s Warm-up with inline 5-vertex graph */}
            <div
              style={{
                paddingBottom: 22,
                borderBottom: `1px solid ${PAPER.ruleStrong}`,
                opacity: q1T,
                transform: `translateY(${lerp(18, 0, q1T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                  01
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: PAPER.muted }}>
                  10 秒热身 · 判二部图
                </span>
              </div>
              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    fontFamily: FONT_SERIF,
                    fontSize: 30,
                    fontWeight: 600,
                    color: PAPER.ink,
                    lineHeight: 1.54,
                  }}
                >
                  右图（4 边形 <Tex math="a\text{-}b\text{-}c\text{-}d\text{-}a" size={28} color={PAPER.ink} /> 加对角线{' '}
                  <Tex math="ac" size={28} color={PAPER.accent} /> 与挂边{' '}
                  <Tex math="ce" size={28} color={PAPER.ink} />）是不是二部图？一句话写理由。
                </div>
                <Quiz1MiniGraph />
              </div>
            </div>

            {/* Quiz 2: Symmetric Difference */}
            <div
              style={{
                paddingBottom: 22,
                borderBottom: `1px solid ${PAPER.ruleStrong}`,
                opacity: q2T,
                transform: `translateY(${lerp(18, 0, q2T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                  02
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: PAPER.muted }}>
                  对称差口算
                </span>
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONT_SERIF,
                  fontSize: 30,
                  fontWeight: 600,
                  color: PAPER.ink,
                  lineHeight: 1.56,
                }}
              >
                在 <Tex math="3\times 3" size={29} color={PAPER.ink} /> 二部图中，当前匹配{' '}
                <Tex math="M = \{(x_1, y_1),\, (x_2, y_2)\}" size={29} color={PAPER.ink} />，若找到增广路{' '}
                <Tex math="P = x_3 - y_1 - x_1 - y_3" size={29} color={PAPER.accent} />，直接写出新匹配{' '}
                <Tex math="M' = M \oplus E(P)" size={29} color={PAPER.accent} />。
              </div>
            </div>

            {/* Quiz 3: Hall vs t-Condition */}
            <div
              style={{
                paddingBottom: 22,
                borderBottom: `1px solid ${PAPER.ruleStrong}`,
                opacity: q3T,
                transform: `translateY(${lerp(18, 0, q3T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                  03
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: PAPER.muted }}>
                  Hall 与 <Tex math="t" size={23} color={PAPER.muted} /> 条件辨析
                </span>
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONT_SERIF,
                  fontSize: 30,
                  fontWeight: 600,
                  color: PAPER.ink,
                  lineHeight: 1.56,
                }}
              >
                4 名骑手配 4 片区：若 <Tex math="x_1, x_2, x_3" size={28} color={PAPER.ink} /> 只熟悉{' '}
                <Tex math="\{y_1, y_2\}" size={28} color={PAPER.accent} />、<Tex math="x_4" size={28} color={PAPER.ink} />{' '}
                熟悉全 4 区，能否全派出？若改为每人至少熟 3 区且每区至多 3 人熟呢？
              </div>
            </div>
          </div>

          {/* Footer CTA */}
          {f >= 404 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 408, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: PAPER.soft }}>
                二部图判别与匹配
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
