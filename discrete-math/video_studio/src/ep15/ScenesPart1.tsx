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
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { CompPipeline, VennDiagram3, VennMode } from './SetFuncPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep15SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 集合与函数三大冤枉坑 (local 0..550f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep15SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.0, rz: 0 },
    { f: 160, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: -8, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 550, scale: 1.03, x: 0, y: -12, rx: 2.0, ry: 0, rz: 0 },
  ];

  const traps = [
    {
      num: '01',
      title: '嵌套容斥少扣或多扣',
      desc: '直接套三圆公式，一遇“能被 3 或 5 但不能被 7”就乱',
      math: '|(A_3 \\cup A_5) - A_7|',
      enterF: 120,
    },
    {
      num: '02',
      title: '函数左复合方向写反',
      desc: '和高数右复合完全相反，顺序一反全题爆零',
      math: '(f \\circ g)(x) = g(f(x))',
      enterF: 205,
    },
    {
      num: '03',
      title: '集合证明选错工具',
      desc: '该用元素法硬推恒等式，该消减号却绕远路',
      math: 'X - Y = X \\cap \\sim Y',
      enterF: 316,
    },
  ];

  const payoffT = easeOutQuart(prog(frame, 430, 18));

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
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 700,
              color: PAPER.accent,
              letterSpacing: '0.04em',
            }}
          >
            集合与函数 · 期末高频防坑
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 700,
              color: PAPER.ink,
              lineHeight: 1.18,
            }}
          >
            三大冤枉失分点
          </div>
          <div style={{ marginTop: 10 }}>
            <HandUnderline width={430} frame={frame} startF={24} durF={20} double />
          </div>

          <div
            style={{
              marginTop: 52,
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
            }}
          >
            {traps.map((item) => {
              const t = easeOutQuart(prog(frame, item.enterF, 18));
              return (
                <div
                  key={item.num}
                  style={{
                    padding: '22px 26px',
                    borderRadius: 12,
                    backgroundColor: PAPER.card,
                    border: `1.2px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 18,
                    opacity: t,
                    transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 30,
                          fontWeight: 700,
                          color: PAPER.accent,
                        }}
                      >
                        {item.num}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_SERIF,
                          fontSize: 34,
                          fontWeight: 700,
                          color: PAPER.ink,
                        }}
                      >
                        {item.title}
                      </span>
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        fontFamily: FONT_SANS,
                        fontSize: 23,
                        color: PAPER.muted,
                        lineHeight: 1.45,
                      }}
                    >
                      {item.desc}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      flexShrink: 0,
                    }}
                  >
                    <Tex math={item.math} size={27} color={PAPER.accent} />
                    <HandCross
                      size={32}
                      frame={frame}
                      startF={item.enterF + 14}
                      durF={12}
                      color={PAPER.accent}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {frame >= 426 && (
            <div
              style={{
                marginTop: 46,
                padding: '22px 28px',
                borderRadius: 12,
                borderLeft: `6px solid ${PAPER.accent}`,
                backgroundColor: 'rgba(217, 68, 41, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: payoffT,
                transform: `translateY(${lerp(14, 0, payoffT).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 36,
                  fontWeight: 700,
                  color: PAPER.ink,
                }}
              >
                一次给齐 <span style={{ color: PAPER.accent }}>3 套考场防坑模板</span>
              </div>
              <HandCheck size={38} frame={frame} startF={448} durF={12} color={PAPER.accent} />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — INCLUSION-EXCLUSION + NESTED CARVE-OUT (local 0..1490f, Obsidian Lab)
 *   Mother problem: 1..210, divisors 3, 5, 7 -> Q1=96, Q2=84, Exact-2=24
 * ============================================================================ */
export const Scene02IncExc: React.FC<Ep15SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.4, ry: -1.0, rz: 0 },
    { f: 340, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 860, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1490, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const vennMode: VennMode =
    frame < 300
      ? 'idle'
      : frame < 541
      ? 'counts'
      : frame < 858
      ? 'outside'
      : frame < 1110
      ? 'union35'
      : frame < 1276
      ? 'carve7'
      : 'exact2';

  const singleT = easeOutCubic(prog(frame, 312, 16));
  const pairT = easeOutCubic(prog(frame, 430, 16));
  const tripleT = easeOutCubic(prog(frame, 494, 16));

  const phase: 'ledger' | 'q1' | 'q2' | 'exact2' =
    frame < 541 ? 'ledger' : frame < 858 ? 'q1' : frame < 1276 ? 'q2' : 'exact2';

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
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 96,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
            题型 01 · 容斥原理与嵌套变式
          </div>
          <div
            style={{
              marginTop: 6,
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
              文氏图挖圆法
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>
              母题：<Tex math="1 \sim 210" size={28} color={LAB.gold} /> 按{' '}
              <Tex math="3, 5, 7" size={28} color={LAB.ink} /> 整除
            </div>
          </div>

          {/* Middle Stage: 3-Circle Venn (left) + Cardinality Ledger (right) */}
          <div
            style={{
              marginTop: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <VennDiagram3
              frame={frame}
              mode={vennMode}
              enterF={125}
              carveStartF={1110}
              exact2StartF={1276}
            />

            {/* Right cardinality ledger */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: 10,
                  border: `1px solid ${LAB.ruleStrong}`,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  opacity: singleT,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: LAB.gold, fontWeight: 700 }}>
                  单圆基数（和 = 142）
                </div>
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <Tex math="|A_3| = 70" size={26} color={LAB.ink} />
                  <Tex math="|A_5| = 42" size={26} color={LAB.ink} />
                  <Tex math="|A_7| = 30" size={26} color={LAB.ink} />
                </div>
              </div>

              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: 10,
                  border: `1px solid ${LAB.ruleStrong}`,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  opacity: pairT,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: LAB.gold, fontWeight: 700 }}>
                  两两交（和 = 30）
                </div>
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <Tex math="|A_3 \cap A_5| = 14" size={24} color={LAB.ink} />
                  <Tex math="|A_3 \cap A_7| = 10" size={24} color={LAB.ink} />
                  <Tex math="|A_5 \cap A_7| = 6" size={24} color={LAB.ink} />
                </div>
              </div>

              <div
                style={{
                  padding: '12px 18px',
                  borderRadius: 10,
                  border: `1.4px solid ${LAB.accent}`,
                  backgroundColor: 'rgba(229, 75, 48, 0.12)',
                  opacity: tripleT,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: LAB.accent, fontWeight: 700 }}>
                  三交集
                </div>
                <div style={{ marginTop: 4 }}>
                  <Tex math="|A_3 \cap A_5 \cap A_7| = 2" size={24} color={LAB.ink} />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Dynamic Calculation Panel (swaps cleanly by phase -> zero crowding) */}
          <div style={{ marginTop: 28 }}>
            {phase === 'ledger' && frame >= 170 && (
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 12,
                  border: `1px solid ${LAB.ruleStrong}`,
                  backgroundColor: 'rgba(243, 239, 231, 0.035)',
                  opacity: easeOutCubic(prog(frame, 175, 18)),
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                  第一步先算齐全部交集基数：
                  <Tex math="|A_k| = \lfloor 210 / k \rfloor" size={32} color={LAB.gold} />
                </div>
                <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 24, color: LAB.soft }}>
                  单圆 3 个 · 两两交 3 个（按最小公倍数 15, 21, 35）· 三交 1 个（105）
                </div>
              </div>
            )}

            {phase === 'q1' && (
              <div
                style={{
                  padding: '26px 30px',
                  borderRadius: 12,
                  border: `1.5px solid ${LAB.ruleStrong}`,
                  backgroundColor: 'rgba(243, 239, 231, 0.045)',
                  opacity: easeOutQuart(prog(frame, 541, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.ink }}>
                    问 1 · 全都不被 <Tex math="3, 5, 7" size={32} color={LAB.gold} /> 整除
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.accent, fontWeight: 700 }}>
                    一减一加一减
                  </div>
                </div>

                <div style={{ marginTop: 22 }}>
                  <Tex
                    math="|\overline{A_3 \cup A_5 \cup A_7}| = 210 - (70+42+30) + (14+10+6) - 2"
                    size={28}
                    color={LAB.ink}
                  />
                </div>

                {frame >= 669 && (
                  <div
                    style={{
                      marginTop: 22,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 672, 16)),
                    }}
                  >
                    <Tex math="= 210 - 142 + 30 - 2" size={36} color={LAB.muted} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <Tex math="= 96" size={48} color={LAB.accent} />
                      <HandCheck size={40} frame={frame} startF={780} durF={12} color={LAB.accent} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {phase === 'q2' && (
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 12,
                  border: `1.8px solid ${LAB.accent}`,
                  backgroundColor: 'rgba(229, 75, 48, 0.09)',
                  opacity: easeOutQuart(prog(frame, 858, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: LAB.ink }}>
                    问 2 · 能被 <Tex math="3" size={32} color={LAB.gold} /> 或{' '}
                    <Tex math="5" size={32} color={LAB.gold} /> 整除，不能被{' '}
                    <Tex math="7" size={32} color={LAB.accent} /> 整除
                  </div>
                </div>

                {frame >= 927 && (
                  <div
                    style={{
                      marginTop: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                      opacity: easeOutCubic(prog(frame, 932, 16)),
                    }}
                  >
                    <Tex
                      math="|(A_3 \cup A_5) - A_7| = |A_3 \cup A_5| - |(A_3 \cap A_7) \cup (A_5 \cap A_7)|"
                      size={27}
                      color={LAB.gold}
                    />
                    {frame >= 1110 && (
                      <div style={{ opacity: easeOutCubic(prog(frame, 1112, 14)) }}>
                        <Tex math="= (70 + 42 - 14) - (10 + 6 - 2)" size={34} color={LAB.ink} />
                      </div>
                    )}
                    {frame >= 1165 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          opacity: easeOutCubic(prog(frame, 1168, 14)),
                        }}
                      >
                        <Tex math="= 98 - 14" size={38} color={LAB.muted} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                          <Tex math="= 84" size={50} color={LAB.accent} />
                          <HandCheck size={42} frame={frame} startF={1214} durF={12} color={LAB.accent} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {phase === 'exact2' && (
              <div
                style={{
                  padding: '26px 30px',
                  borderRadius: 12,
                  border: `1.6px solid ${LAB.gold}`,
                  backgroundColor: 'rgba(215, 179, 108, 0.10)',
                  opacity: easeOutQuart(prog(frame, 1276, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.gold }}>
                  防坑口诀 · 恰被两个整除
                </div>
                <div style={{ marginTop: 18 }}>
                  <Tex
                    math="(|A_3\cap A_5| + |A_3\cap A_7| + |A_5\cap A_7|) - 3\,|A_3\cap A_5\cap A_7|"
                    size={27}
                    color={LAB.ink}
                  />
                </div>
                <div
                  style={{
                    marginTop: 18,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Tex math="= (14 + 10 + 6) - 3 \times 2 = 24" size={34} color={LAB.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                    中心被算 3 次 → 减 3 倍！
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — LEFT COMPOSITION TRAP + BIJECTION/INVERSE (local 0..1590f, Warm Paper)
 *   Mother problem: f(x)=3x+1, g(x)=x^2-2
 * ============================================================================ */
export const Scene03LeftComp: React.FC<Ep15SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 450, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1150, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1590, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const stage: 'alert' | 'pipeline' | 'bijection' =
    frame < 453 ? 'alert' : frame < 1153 ? 'pipeline' : 'bijection';

  const leftPop = anticipatePop(frame, 209, 16, { alreadyVisible: true, overshootScale: 1.04 });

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
            top: 98,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
            题型 02 · 函数左复合方向陷阱
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
            先喂左边 <Tex math="f" size={48} color={PAPER.accent} />，再喂右边{' '}
            <Tex math="g" size={48} color={PAPER.ink} />
          </div>

          {/* STAGE A: Giant Right vs Left Composition Contrast (f < 453) */}
          {stage === 'alert' && (
            <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 32 }}>
              {/* Wrong in discrete math: Calculus right composition */}
              <div
                style={{
                  position: 'relative',
                  padding: '28px 32px',
                  borderRadius: 12,
                  backgroundColor: PAPER.card,
                  border: `1.2px solid ${PAPER.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 103, 18)),
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted, fontWeight: 600 }}>
                  高数习惯 · 右复合（离散数学里写反直接爆零）
                </div>
                <div style={{ marginTop: 18, position: 'relative', display: 'inline-block' }}>
                  <Tex math="(f \circ g)(x) = f\big(g(x)\big)" size={48} color={PAPER.soft} />
                  <HandStrike
                    width={480}
                    height={56}
                    frame={frame}
                    startF={192}
                    durF={16}
                    color={PAPER.accent}
                    strokeWidth={5.5}
                  />
                </div>
              </div>

              {/* Correct in discrete math: Left composition */}
              {frame >= 180 && (
                <div
                  style={{
                    position: 'relative',
                    padding: '34px 32px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(217, 68, 41, 0.08)',
                    border: `2.5px solid ${PAPER.accent}`,
                    opacity: easeOutQuart(prog(frame, 185, 18)),
                    transform: `scale(${leftPop.scale.toFixed(4)})`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 26,
                        fontWeight: 700,
                        color: PAPER.accent,
                      }}
                    >
                      离散数学 · 左复合（屈婉玲体系）
                    </span>
                    <HandCheck size={38} frame={frame} startF={230} durF={12} color={PAPER.accent} />
                  </div>

                  <div style={{ marginTop: 22, position: 'relative', display: 'inline-block' }}>
                    <HighlightSweep
                      frame={frame}
                      startF={220}
                      durF={20}
                      style={{ left: -8, right: -8, top: 8, bottom: 4 }}
                    />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <Tex math="(f \circ g)(x) = g\big(f(x)\big)" size={54} color={PAPER.ink} />
                    </div>
                  </div>

                  {frame >= 355 && (
                    <div
                      style={{
                        marginTop: 24,
                        fontFamily: FONT_SERIF,
                        fontSize: 32,
                        fontWeight: 700,
                        color: PAPER.ink,
                        opacity: easeOutCubic(prog(frame, 360, 14)),
                      }}
                    >
                      口诀：从左往右走，先喂左边 <Tex math="f" size={34} color={PAPER.accent} />，再喂右边{' '}
                      <Tex math="g" size={34} color={PAPER.ink} />！
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Persistent compact mother-problem bar for Stage B & C */}
          {stage !== 'alert' && (
            <div
              style={{
                marginTop: 20,
                padding: '16px 24px',
                borderRadius: 10,
                backgroundColor: PAPER.card,
                border: `1.2px solid ${PAPER.ruleStrong}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <Tex math="f(x) = 3x + 1,\quad g(x) = x^2 - 2" size={30} color={PAPER.ink} />
              <Tex math="(f\circ g)(x) = g(f(x))" size={26} color={PAPER.accent} />
            </div>
          )}

          {/* STAGE B: Dual-Machine Pipeline Animation (f = 453..1152) */}
          {stage === 'pipeline' && (
            <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <CompPipeline
                frame={frame}
                enterF={615}
                step1F={655}
                step2F={747}
                titleTex="(f \circ g)(x) = g(f(x))"
                firstMachine={{
                  name: 'f',
                  ruleTex: '3x + 1',
                  outTex: '3x + 1',
                }}
                secondMachine={{
                  name: 'g',
                  ruleTex: '(3x + 1)^2 - 2',
                  outTex: '9x^2 + 6x - 1',
                }}
                highlightAccent
              />

              <CompPipeline
                frame={frame}
                enterF={845}
                step1F={885}
                step2F={992}
                titleTex="(g \circ f)(x) = f(g(x))"
                firstMachine={{
                  name: 'g',
                  ruleTex: 'x^2 - 2',
                  outTex: 'x^2 - 2',
                }}
                secondMachine={{
                  name: 'f',
                  ruleTex: '3(x^2 - 2) + 1',
                  outTex: '3x^2 - 5',
                }}
              />

              {frame >= 1078 && (
                <div
                  style={{
                    padding: '18px 24px',
                    borderRadius: 10,
                    borderLeft: `6px solid ${PAPER.accent}`,
                    backgroundColor: 'rgba(217, 68, 41, 0.09)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 1082, 14)),
                  }}
                >
                  <Tex math="9x^2 + 6x - 1 \;\neq\; 3x^2 - 5" size={32} color={PAPER.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.ink }}>
                    顺序写反，直接爆零！
                  </span>
                </div>
              )}
            </div>
          )}

          {/* STAGE C: Bijection & Inverse 3-Step Quick Check (f = 1153..1590) */}
          {stage === 'bijection' && (
            <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 34,
                  fontWeight: 700,
                  color: PAPER.ink,
                  opacity: easeOutCubic(prog(frame, 1153, 14)),
                }}
              >
                双射与反函数 · 3 步速判（<Tex math="\mathbb{R} \to \mathbb{R}" size={30} color={PAPER.muted} />）
              </div>

              {/* f(x) = 3x+1 -> Bijection ✓ */}
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 12,
                  backgroundColor: PAPER.card,
                  border: `1.8px solid ${PAPER.accent}`,
                  opacity: easeOutQuart(prog(frame, 1175, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="f(x) = 3x + 1" size={36} color={PAPER.ink} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                      单射 + 满射 ⇒ 双射
                    </span>
                    <HandCheck size={34} frame={frame} startF={1255} durF={12} color={PAPER.accent} />
                  </div>
                </div>
                {frame >= 1282 && (
                  <div
                    style={{
                      marginTop: 18,
                      paddingTop: 16,
                      borderTop: `1px solid ${PAPER.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 1288, 14)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                      反解 <Tex math="y = 3x + 1" size={26} color={PAPER.muted} /> 得反函数：
                    </span>
                    <Tex math="f^{-1}(x) = \dfrac{x - 1}{3}" size={38} color={PAPER.accent} />
                  </div>
                )}
              </div>

              {/* g(x) = x^2 - 2 -> Fails both ✗ */}
              {frame >= 1368 && (
                <div
                  style={{
                    padding: '24px 28px',
                    borderRadius: 12,
                    backgroundColor: PAPER.card,
                    border: `1.4px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 1372, 16)),
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Tex math="g(x) = x^2 - 2" size={36} color={PAPER.ink} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.crossRed }}>
                        无反函数
                      </span>
                      <HandCross size={34} frame={frame} startF={1500} durF={12} color={PAPER.crossRed} />
                    </div>
                  </div>

                  <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: PAPER.crossRed }}>
                        ✗ 非单射
                      </span>
                      <Tex math="g(1) = g(-1) = -1" size={30} color={PAPER.ink} />
                    </div>
                    {frame >= 1438 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          opacity: easeOutCubic(prog(frame, 1442, 14)),
                        }}
                      >
                        <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: PAPER.crossRed }}>
                          ✗ 非满射
                        </span>
                        <Tex math="g(x) \ge -2 \implies -5\ \text{无原像}" size={29} color={PAPER.ink} />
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
