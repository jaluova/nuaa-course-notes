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
  HandCross,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { DominoTile, ProofLedger, ProofRowDef } from './LogicPrimitives';
import { Ep02SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — PITFALL: 考场最惨两个错觉（炭黑，0..890f）
 * ============================================================================ */
export const Scene04Pitfall: React.FC<Ep02SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 0, y: 18, rx: 3.0, ry: -1.4, rz: 0 },
    { f: 175, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 695, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
    { f: 840, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
    { f: 890, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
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
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 128,
          }}
        >
          {/* Scene Header */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
              考场最惨 2 个错觉
            </div>
            <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.accent }}>
              一犯直接扣光
            </span>
          </div>

          {/* Everyday Anchor: 下雨 → 地湿 */}
          <div
            style={{
              marginTop: 28,
              padding: '22px 30px',
              borderRadius: 14,
              backgroundColor: LAB.card,
              border: `1.5px solid ${LAB.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: easeOutQuart(prog(frame, 118, 16)),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                生活锚点
              </span>
              <Tex math="\text{下雨}\;(A) \;\longrightarrow\; \text{地湿}\;(B)" size={36} color={LAB.gold} />
            </div>
            <Tex math="A \to B" size={38} color={LAB.ink} />
          </div>

          {/* Left vs Right Fallacy Columns */}
          <div
            style={{
              marginTop: 34,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 24,
            }}
          >
            {/* Pitfall 1: Affirming the Consequent */}
            <div
              style={{
                position: 'relative',
                padding: '28px 26px 32px',
                borderRadius: 16,
                backgroundColor: LAB.card,
                border: `2px solid ${frame >= 278 ? LAB.accent : LAB.ruleStrong}`,
                opacity: easeOutQuart(prog(frame, 174, 16)),
                transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 174, 16))).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                  坑 01
                </span>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
                  肯后谬误
                </span>
              </div>

              <div
                style={{
                  marginTop: 28,
                  padding: '24px 16px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 18,
                  position: 'relative',
                }}
              >
                <Tex math="A \to B,\quad B" size={40} color={LAB.ink} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, minHeight: 62 }}>
                  <Tex math="\Longrightarrow\ A\ ?" size={42} color={frame >= 278 ? LAB.soft : LAB.accent} />
                  {frame >= 278 && (
                    <HandCross
                      size={56}
                      frame={frame}
                      startF={279}
                      durF={12}
                      color={LAB.accent}
                      strokeWidth={5.8}
                    />
                  )}
                </div>
              </div>

              <div
                style={{
                  marginTop: 24,
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  fontWeight: 600,
                  color: LAB.gold,
                  lineHeight: 1.5,
                  opacity: easeOutCubic(prog(frame, 321, 14)),
                }}
              >
                地湿了，也可能是洒水车刚过！
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  color: LAB.muted,
                  opacity: easeOutCubic(prog(frame, 321, 14)),
                }}
              >
                反例：<Tex math="A = 0,\ B = 1" size={24} color={LAB.muted} />
              </div>
            </div>

            {/* Pitfall 2: Denying the Antecedent */}
            <div
              style={{
                position: 'relative',
                padding: '28px 26px 32px',
                borderRadius: 16,
                backgroundColor: LAB.card,
                border: `2px solid ${frame >= 568 ? LAB.accent : LAB.ruleStrong}`,
                opacity: easeOutQuart(prog(frame, 421, 16)),
                transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 421, 16))).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                  坑 02
                </span>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
                  否前谬误
                </span>
              </div>

              <div
                style={{
                  marginTop: 28,
                  padding: '24px 16px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 18,
                  position: 'relative',
                }}
              >
                <Tex math="A \to B,\quad \neg A" size={40} color={LAB.ink} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, minHeight: 62 }}>
                  <Tex math="\Longrightarrow\ \neg B\ ?" size={42} color={frame >= 568 ? LAB.soft : LAB.accent} />
                  {frame >= 568 && (
                    <HandCross
                      size={56}
                      frame={frame}
                      startF={570}
                      durF={12}
                      color={LAB.accent}
                      strokeWidth={5.8}
                    />
                  )}
                </div>
              </div>

              <div
                style={{
                  marginTop: 24,
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  fontWeight: 600,
                  color: LAB.gold,
                  lineHeight: 1.5,
                  opacity: easeOutCubic(prog(frame, 619, 14)),
                }}
              >
                没下雨，地照样可能湿！
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  color: LAB.muted,
                  opacity: easeOutCubic(prog(frame, 619, 14)),
                }}
              >
                反例：<Tex math="A = 0,\ B = 1" size={24} color={LAB.muted} />
              </div>
            </div>
          </div>

          {/* Bottom Ironclad Mantra */}
          {frame >= 692 && (
            <div
              style={{
                marginTop: 42,
                padding: '28px 34px',
                borderRadius: 16,
                backgroundColor: 'rgba(229, 75, 48, 0.14)',
                border: `2px solid ${LAB.accent}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
                opacity: easeOutQuart(prog(frame, 695, 16)),
                transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 695, 16))).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: LAB.ink }}>
                肯前推后 · 否后推前 ·{' '}
                <span style={{ color: LAB.accent }}>反过来全错！</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.gold, fontWeight: 600 }}>
                  <Tex math="A \to B,\ A \Rightarrow B" size={28} color={LAB.gold} /> (MP)
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.gold, fontWeight: 600 }}>
                  <Tex math="A \to B,\ \neg B \Rightarrow \neg A" size={28} color={LAB.gold} /> (MT)
                </span>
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
 * SCENE 05 — CP & WORD PROBLEM: 动作 2·CP 附加前提法 + 文字应用题（暖纸，0..1580f）
 * ============================================================================ */
export const Scene05CpWord: React.FC<Ep02SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 160, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.4, rz: 0 },
    { f: 380, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 1050, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 1525, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0, rz: 0 },
    { f: 1580, scale: 1.04, x: 0, y: 0, rx: 2.0, ry: 0, rz: 0 },
  ];

  // Phase 0 (0..356): CP Iron Rule Demo
  const inP0 = frame < 358;
  const p0Out = easeInOutCubic(prog(frame, 342, 16));

  // Phase 1 (358..1043): Word Problem + Slice at "因此" + Symbol Translation
  const inP1 = frame >= 358 && frame < 1044;
  const p1In = easeOutQuart(prog(frame, 358, 16));
  const p1Out = easeInOutCubic(prog(frame, 1028, 16));

  // Phase 2 (1044..1580): CP 6-step Clean Proof Ledger + Final CP Closure
  const inP2 = frame >= 1044;
  const p2In = easeOutQuart(prog(frame, 1044, 16));

  const cpRows: ProofRowDef[] = [
    {
      step: '①',
      math: 'p',
      reason: '附加前提引入 (CP 借壳)',
      enterF: 1054,
      activeUntilF: 1176,
    },
    {
      step: '②',
      math: 'p \\lor q',
      reason: '① 附加律',
      enterF: 1176,
      activeUntilF: 1236,
    },
    {
      step: '③',
      math: 'r \\land s',
      reason: '② 与前提 1 · MP',
      enterF: 1236,
      activeUntilF: 1309,
    },
    {
      step: '④',
      math: 'r',
      reason: '③ 化简律',
      enterF: 1309,
      activeUntilF: 1352,
    },
    {
      step: '⑤',
      math: 'r \\lor s',
      reason: '④ 附加律',
      enterF: 1352,
      activeUntilF: 1394,
    },
    {
      step: '⑥',
      math: 't',
      reason: '⑤ 与前提 2 · MP',
      enterF: 1394,
      activeUntilF: 1460,
    },
    {
      step: '⑦',
      math: 'p \\to t',
      reason: '①⑥ CP 规则收官',
      enterF: 1460,
      isResult: true,
    },
  ];

  // Phase 0: Borrowing animation C moves left into premises
  const borrowT = easeInOutCubic(prog(frame, 232, 36));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="pull-out"
        exitStyle="whip-right"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 120,
          }}
        >
          {/* Scene Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 700, color: PAPER.ink }}>
              动作 02 · CP 附加前提法
            </div>
            <Tex math="C \to D" size={38} color={PAPER.accent} />
          </div>

          {/* PHASE 0: CP Iron Rule Visual */}
          {inP0 && (
            <div style={{ marginTop: 48, opacity: 1 - p0Out }}>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 30,
                  fontWeight: 700,
                  color: PAPER.muted,
                }}
              >
                结论带箭头怎么破？一条铁律直接降维：
              </div>

              {/* Before -> After Borrow Box */}
              <div
                style={{
                  marginTop: 44,
                  padding: '44px 36px',
                  borderRadius: 18,
                  backgroundColor: PAPER.card,
                  border: `2px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 44,
                }}
              >
                {/* Row 1: Original Goal */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 28,
                    opacity: easeOutQuart(prog(frame, 121, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted, fontWeight: 600 }}>
                    原题目标
                  </span>
                  <Tex math="\text{原有前提} \;\vdash\; C \to D" size={44} color={PAPER.ink} />
                </div>

                {/* Arrow showing borrowing C */}
                {frame >= 180 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                      opacity: easeOutCubic(prog(frame, 182, 16)),
                    }}
                  >
                    <Tex math="\Big\Downarrow" size={40} color={PAPER.accent} />
                    <span
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 34,
                        fontWeight: 700,
                        color: PAPER.accent,
                      }}
                    >
                      CP 借壳：把前件 <Tex math="C" size={36} color={PAPER.accent} /> 借进前提！
                    </span>
                  </div>
                )}

                {/* Row 2: Slimmed Goal */}
                {frame >= 230 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 24,
                      padding: '22px 32px',
                      borderRadius: 14,
                      backgroundColor: 'rgba(217, 68, 41, 0.09)',
                      border: `2px solid ${PAPER.accent}`,
                      opacity: easeOutQuart(prog(frame, 234, 18)),
                      transform: `scale(${lerp(0.95, 1, borrowT).toFixed(4)})`,
                    }}
                  >
                    <Tex math="\text{原有前提},\;" size={40} color={PAPER.ink} />
                    <DominoTile
                      math="C"
                      surface="paper"
                      frame={frame}
                      enterF={234}
                      popStartF={248}
                      tone="accent"
                      size="sm"
                    />
                    <Tex math="\;\vdash\; D" size={44} color={PAPER.accent} />
                  </div>
                )}
              </div>

              {frame >= 290 && (
                <div
                  style={{
                    marginTop: 44,
                    textAlign: 'center',
                    fontFamily: FONT_SERIF,
                    fontSize: 40,
                    fontWeight: 700,
                    color: PAPER.ink,
                    opacity: easeOutQuart(prog(frame, 293, 14)),
                  }}
                >
                  手里白捡一张单文字{' '}
                  <Tex math="C" size={44} color={PAPER.accent} />，目标瘦身成只证{' '}
                  <Tex math="D" size={44} color={PAPER.accent} />！
                </div>
              )}
            </div>
          )}

          {/* PHASE 1: Word Problem + Slice at "因此" + Translation */}
          {inP1 && (
            <div style={{ marginTop: 28, opacity: p1In * (1 - p1Out) }}>
              <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                例 2 · 期末经典文字推理题
              </div>

              {/* Word Problem Text Plate */}
              <div
                style={{
                  marginTop: 18,
                  padding: '28px 32px',
                  borderRadius: 16,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  fontFamily: FONT_SERIF,
                  fontSize: 32,
                  fontWeight: 600,
                  color: PAPER.ink,
                  lineHeight: 1.62,
                }}
              >
                <div>
                  <span style={{ opacity: frame >= 398 ? 1 : 0.35 }}>
                    如果他是计科本科生或研究生，则学过 Python 且学过 C++；
                  </span>
                </div>
                <div style={{ marginTop: 8 }}>
                  <span style={{ opacity: frame >= 554 ? 1 : 0.35 }}>
                    只要学过 Python 或 C++，就会编程。
                  </span>
                </div>

                {/* Visual Slice Divider at "因此" */}
                {frame >= 795 && (
                  <div
                    style={{
                      margin: '16px 0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      opacity: easeOutQuart(prog(frame, 797, 14)),
                    }}
                  >
                    <div style={{ flex: 1, height: 2.5, backgroundColor: PAPER.accent }} />
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 23,
                        fontWeight: 700,
                        color: PAPER.accent,
                      }}
                    >
                      一刀切开：上为前提 / 下为结论
                    </span>
                    <div style={{ flex: 1, height: 2.5, backgroundColor: PAPER.accent }} />
                  </div>
                )}

                <div style={{ marginTop: frame >= 795 ? 0 : 8 }}>
                  <span
                    style={{
                      color: frame >= 795 ? PAPER.accent : PAPER.ink,
                      fontWeight: 700,
                    }}
                  >
                    因此
                  </span>
                  <span style={{ opacity: frame >= 654 ? 1 : 0.35 }}>
                    ，如果他是计科本科生，就会编程。
                  </span>
                </div>
              </div>

              {/* Step 1: Symbol Legend + Formalization */}
              {frame >= 895 && (
                <div
                  style={{
                    marginTop: 28,
                    padding: '26px 30px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(23, 23, 23, 0.03)',
                    border: `1.5px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 900, 16)),
                    transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 900, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '12px 26px',
                      paddingBottom: 18,
                      borderBottom: `1px solid ${PAPER.rule}`,
                      fontFamily: FONT_SANS,
                      fontSize: 25,
                      color: PAPER.muted,
                    }}
                  >
                    <span>
                      <Tex math="p" size={28} color={PAPER.accent} /> 本科生
                    </span>
                    <span>
                      <Tex math="q" size={28} color={PAPER.ink} /> 研究生
                    </span>
                    <span>
                      <Tex math="r" size={28} color={PAPER.ink} /> Python
                    </span>
                    <span>
                      <Tex math="s" size={28} color={PAPER.ink} /> C++
                    </span>
                    <span>
                      <Tex math="t" size={28} color={PAPER.accent} /> 会编程
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 16,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                        前提 1
                      </span>
                      <Tex math="(p \lor q) \to (r \land s)" size={36} color={PAPER.ink} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                        前提 2
                      </span>
                      <Tex math="(r \lor s) \to t" size={36} color={PAPER.ink} />
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 18,
                        paddingTop: 12,
                        borderTop: `1px solid ${PAPER.rule}`,
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                        要证结论
                      </span>
                      <div style={{ display: 'inline-flex', flexDirection: 'column' }}>
                        <Tex math="p \to t" size={40} color={PAPER.accent} />
                        <HandUnderline width={118} frame={frame} startF={960} durF={16} />
                      </div>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.accent, fontWeight: 600 }}>
                        带箭头 → 立刻用 CP！
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PHASE 2: CP Proof 7-Step Clean Ledger */}
          {inP2 && (
            <div style={{ marginTop: 22, opacity: p2In }}>
              {/* Top Premises + CP Target Banner */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 22px',
                  borderRadius: 12,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, fontWeight: 700 }}>
                    前提：
                  </span>
                  <Tex math="(p \lor q) \to (r \land s)" size={25} color={PAPER.ink} />
                  <span style={{ color: PAPER.soft }}>·</span>
                  <Tex math="(r \lor s) \to t" size={25} color={PAPER.ink} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                    借
                  </span>
                  <Tex math="p" size={28} color={PAPER.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                    证
                  </span>
                  <Tex math="t" size={28} color={PAPER.accent} />
                </div>
              </div>

              <ProofLedger rows={cpRows} frame={frame} mathSize={34} rowGap={11} />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — RECAP: 考场三步照抄清单（暖纸，0..680f）
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep02SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 280, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 680, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
  ];

  const steps: Array<{
    num: string;
    title: string;
    tex: string;
    desc: React.ReactNode;
    enterF: number;
  }> = [
    {
      num: '01',
      title: '先切再译',
      tex: '\\text{因此} \\;/\\; \\text{所以}',
      desc: '文字应用题先找“因此/所以”，一刀切开前提与结论，再设命题变元翻译成公式',
      enterF: 55,
    },
    {
      num: '02',
      title: 'CP 借壳',
      tex: 'C \\to D',
      desc: (
        <>
          只要结论长得像 <Tex math="C \to D" size={28} color={PAPER.accent} />，立刻用{' '}
          <span style={{ fontFamily: FONT_MONO, fontWeight: 700, color: PAPER.accent }}>CP</span> 把前件{' '}
          <Tex math="C" size={28} color={PAPER.accent} /> 借进前提、目标瘦身转证{' '}
          <Tex math="D" size={28} color={PAPER.accent} />
        </>
      ),
      enterF: 218,
    },
    {
      num: '03',
      title: '盯紧单文字',
      tex: '\\text{MP} / \\text{MT} / \\text{DS}',
      desc: '死盯孤立单文字多米诺触发正推、倒推、排除；牢记肯前推后、否后推前，绝不反推！',
      enterF: 418,
    },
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
            top: 178,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={14} durF={18} />
          </div>

          <div style={{ marginTop: 64, display: 'flex', flexDirection: 'column', gap: 46 }}>
            {steps.map((st) => {
              const t = easeOutQuart(prog(frame, st.enterF, 18));
              return (
                <div
                  key={st.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 26,
                    paddingBottom: 32,
                    borderBottom: `1px solid ${PAPER.rule}`,
                    opacity: t,
                    transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 44,
                      fontWeight: 700,
                      color: PAPER.accent,
                      lineHeight: 1.1,
                      width: 64,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                          {st.title}
                        </span>
                        <HandCheck size={34} frame={frame} startF={st.enterF + 12} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.tex} size={30} color={PAPER.accent} />
                    </div>
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.56 }}>
                      {st.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题（全 KaTeX 行内公式 + 安全区 56 帧锁定）
 * local 0..630f, FREEZE_LOCAL = 574 (last sub ends at 569 -> 56 frozen frames: 574..629)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep02SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 574;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 410, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒防坑心算',
      body: (
        <>
          已知 <Tex math="p \to q" size={32} color={PAPER.ink} /> 与{' '}
          <Tex math="\neg q" size={32} color={PAPER.accent} />，能推出什么？如果已知的是{' '}
          <Tex math="p \to q" size={32} color={PAPER.ink} /> 与{' '}
          <Tex math="q" size={32} color={PAPER.accent} /> 呢？
        </>
      ),
      enterF: 78,
    },
    {
      idx: '02',
      tag: '直接证明',
      body: (
        <>
          由前提 <Tex math="p \to (q \to r)" size={32} color={PAPER.ink} />、
          <Tex math="p" size={32} color={PAPER.ink} />、
          <Tex math="\neg r" size={32} color={PAPER.ink} />，用直接证明法推出结论{' '}
          <Tex math="\neg q" size={32} color={PAPER.accent} />。
        </>
      ),
      enterF: 255,
    },
    {
      idx: '03',
      tag: 'CP 综合',
      body: (
        <>
          由前提 <Tex math="p \to (q \lor r)" size={32} color={PAPER.ink} />、
          <Tex math="q \to s" size={32} color={PAPER.ink} />、
          <Tex math="\neg r" size={32} color={PAPER.ink} />，用附加前提法证明{' '}
          <Tex math="p \to s" size={32} color={PAPER.accent} />。
        </>
      ),
      enterF: 355,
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
        breathIntensity={f >= 400 ? 0 : 0.7}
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
          <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 700, color: PAPER.ink }}>
            截屏自测 · 3 道阶梯题
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={470} frame={f} startF={20} durF={20} />
          </div>

          <div style={{ marginTop: 46, display: 'flex', flexDirection: 'column', gap: 36 }}>
            {quizzes.map((q) => {
              const t = easeOutQuart(prog(f, q.enterF, 18));
              return (
                <div
                  key={q.idx}
                  style={{
                    paddingBottom: 28,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                      {q.idx}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                      {q.tag}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 12,
                      fontFamily: FONT_SERIF,
                      fontSize: 31,
                      fontWeight: 600,
                      color: PAPER.ink,
                      lineHeight: 1.56,
                    }}
                  >
                    {q.body}
                  </div>
                </div>
              );
            })}
          </div>

          {f >= 470 && (
            <div
              style={{
                marginTop: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 474, 18)),
                transform: anticipatePop(f, 474, 16, { alreadyVisible: true }).transform,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                命题逻辑推理证明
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
