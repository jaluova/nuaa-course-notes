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
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { DiagonalMatrix2x2, QuantExpandCard } from './LogicCounterPrimitives';

export interface Ep16SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK (Warm Paper, local 0..550f)
 * Two anti-routine exam pain points: Finite-domain counterexamples + Reductio.
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep16SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 6, y: 26, rx: 3.4, ry: -2.0, rz: -0.2 },
    { f: 114, scale: 1.02, x: 0, y: 8, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 306, scale: 1.02, x: 0, y: -8, rx: 2.2, ry: 0.8, rz: 0 },
    { f: 467, scale: 1.04, x: 0, y: -14, rx: 2.6, ry: 0, rz: 0 },
    { f: 530, scale: 1.05, x: 0, y: -10, rx: 2.6, ry: 0, rz: 0, ease: 'cushioned' },
  ];

  const titleT = easeOutQuart(prog(frame, 0, 18));
  const card1T = easeOutQuart(prog(frame, 114, 18));
  const card2T = easeOutQuart(prog(frame, 306, 18));
  const heroT = easeOutQuart(prog(frame, 467, 16));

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
          {/* Hero Editorial Title */}
          <div
            style={{
              opacity: lerp(0.85, 1, titleT),
              transform: `translateY(${lerp(16, 0, titleT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 26,
                fontWeight: 700,
                color: PAPER.accent,
                letterSpacing: '0.04em',
              }}
            >
              数理逻辑 · 两大反套路丢分点
            </div>
            <div
              style={{
                marginTop: 12,
                fontFamily: FONT_SERIF,
                fontSize: 66,
                fontWeight: 700,
                color: PAPER.ink,
                letterSpacing: '-0.02em',
                lineHeight: 1.18,
              }}
            >
              一阶造反例 <span style={{ color: PAPER.soft, fontWeight: 400 }}>&amp;</span> 归谬法推理
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={580} frame={frame} startF={24} durF={22} strokeWidth={4.8} />
            </div>
          </div>

          {/* Pain Card 01: Finite domain counterexample */}
          <div
            style={{
              marginTop: 48,
              padding: '30px 36px',
              backgroundColor: PAPER.card,
              border: `1.5px solid ${PAPER.ruleStrong}`,
              borderLeft: `6px solid ${PAPER.accent}`,
              borderRadius: 12,
              boxShadow: '0 12px 32px rgba(23, 23, 23, 0.05)',
              opacity: card1T,
              transform: `translateY(${lerp(24, 0, card1T).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                  01
                </span>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
                  有限个体域证不等值
                </span>
              </div>
              <HandCross size={42} frame={frame} startF={250} durF={12} color={PAPER.accent} />
            </div>
            <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex
                math="\exists x(P(x)\land Q(x)) \;\stackrel{?}{\Longleftrightarrow}\; \exists x P(x)\land \exists x Q(x)"
                size={38}
                color={PAPER.ink}
              />
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_SANS,
                fontSize: 27,
                fontWeight: 600,
                color: PAPER.muted,
              }}
            >
              卡壳点：量词套着合取析取，完全不知道怎么赋值？
            </div>
          </div>

          {/* Pain Card 02: Reductio ad absurdum */}
          <div
            style={{
              marginTop: 30,
              padding: '30px 36px',
              backgroundColor: PAPER.card,
              border: `1.5px solid ${PAPER.ruleStrong}`,
              borderLeft: `6px solid ${PAPER.ink}`,
              borderRadius: 12,
              boxShadow: '0 12px 32px rgba(23, 23, 23, 0.05)',
              opacity: card2T,
              transform: `translateY(${lerp(24, 0, card2T).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                02
              </span>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
                命题推理直接顺推卡死
              </span>
            </div>
            <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex
                math="p\to q,\;\; q\to r,\;\; \neg r\lor s,\;\; \neg s \;\;\vdash\;\; \neg p"
                size={40}
                color={PAPER.ink}
              />
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_SANS,
                fontSize: 27,
                fontWeight: 600,
                color: PAPER.muted,
              }}
            >
              卡壳点：顺推绕晕，忘了用<span style={{ color: PAPER.accent, fontWeight: 700 }}>归谬法</span>借力打力！
            </div>
          </div>

          {/* Bottom Promise Strip */}
          {frame >= 460 && (
            <div
              style={{
                marginTop: 46,
                display: 'flex',
                justifyContent: 'center',
                opacity: heroT,
                transform: `translateY(${lerp(16, 0, heroT).toFixed(1)}px)`,
              }}
            >
              <div style={{ position: 'relative', padding: '10px 26px' }}>
                <HighlightSweep
                  frame={frame}
                  startF={470}
                  durF={18}
                  color={PAPER.amberCell}
                  style={{ inset: 0 }}
                />
                <span
                  style={{
                    position: 'relative',
                    fontFamily: FONT_SERIF,
                    fontSize: 42,
                    fontWeight: 700,
                    color: PAPER.ink,
                  }}
                >
                  对角错位赋值 · 结论取反撞矛盾 — 两招打通！
                </span>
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
 * SCENE 02 — QUANTIFIER EXPANSION RULE (Obsidian Lab, local 0..1000f)
 * Finite domain D={a, b}: forall = AND ("全都要"), exists = OR ("至少一个").
 * ============================================================================ */
export const Scene02ExpandRule: React.FC<Ep16SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 197, scale: 1.02, x: 0, y: 6, rx: 2.2, ry: 0.4, rz: 0 },
    { f: 463, scale: 1.02, x: 0, y: -4, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 765, scale: 1.04, x: 0, y: -14, rx: 2.4, ry: 0, rz: 0 },
    { f: 1000, scale: 1.02, x: 0, y: -10, rx: 2.0, ry: 0, rz: 0 },
  ];

  const domainT = easeOutQuart(prog(frame, 48, 18));
  const insightT = easeOutQuart(prog(frame, 765, 18));
  const insightPop = anticipatePop(frame, 867, 16, {
    alreadyVisible: true,
    dipScale: 0.96,
    overshootScale: 1.04,
    crouchY: 3,
  });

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
            top: 120,
          }}
        >
          {/* Scene Title */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
            底层钥匙 · 消去量词
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_SERIF,
              fontSize: 56,
              fontWeight: 700,
              color: LAB.ink,
              lineHeight: 1.15,
            }}
          >
            有限个体域展开对照卡
          </div>

          {/* Domain Banner D = {a, b} */}
          <div
            style={{
              marginTop: 32,
              padding: '20px 30px',
              borderRadius: 12,
              backgroundColor: 'rgba(215, 179, 108, 0.10)',
              border: `1.5px solid ${LAB.gold}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: domainT,
              transform: `translateY(${lerp(16, 0, domainT).toFixed(1)}px)`,
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: LAB.ink }}>
              设有限个体域只有 2 个元素
            </span>
            <Tex math="D = \{a,\, b\}" size={46} color={LAB.gold} />
          </div>

          {/* Two Expansion Cards */}
          <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 28 }}>
            <QuantExpandCard
              frame={frame}
              enterF={197}
              expandF={356}
              tag="全称量词"
              humanMeaning="全都要"
              formulaTex="\forall x\, A(x)"
              expandedTex="A(a) \land A(b)"
              opLabel="拆成合取 ∧"
            />
            <QuantExpandCard
              frame={frame}
              enterF={463}
              expandF={660}
              tag="存在量词"
              humanMeaning="至少一个"
              formulaTex="\exists x\, A(x)"
              expandedTex="A(a) \lor A(b)"
              opLabel="拆成析取 ∨"
            />
          </div>

          {/* Core Punchline */}
          <div
            style={{
              marginTop: 46,
              padding: '28px 34px',
              borderRadius: 12,
              backgroundColor: 'rgba(229, 75, 48, 0.12)',
              border: `1.5px solid ${LAB.accent}`,
              opacity: insightT,
              transform: `translateY(${lerp(20, 0, insightT).toFixed(1)}px) scale(${insightPop.scale.toFixed(4)})`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, color: LAB.accent }}>
              核心直觉
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: FONT_SERIF,
                fontSize: 38,
                fontWeight: 700,
                color: LAB.ink,
                lineHeight: 1.4,
              }}
            >
              个体域只有 2 个元素 <Tex math="\implies" size={36} color={LAB.gold} /> 一阶公式瞬间退化成
              <span style={{ color: LAB.gold }}>命题真值表</span>！
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={380} frame={frame} startF={880} durF={20} color={LAB.accent} strokeWidth={4.2} />
            </div>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — COUNTEREXAMPLE BY DIAGONAL MISMATCH (Warm Paper, local 0..1830f)
 * Prove exists x (P(x)/\Q(x)) != exists x P(x) /\ exists x Q(x) on D={a,b}.
 * ============================================================================ */
export const Scene03CounterEx: React.FC<Ep16SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.4, ry: -1.0, rz: 0 },
    { f: 382, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.5, rz: 0 },
    { f: 700, scale: 1.03, x: 0, y: -6, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 1065, scale: 1.02, x: 0, y: -12, rx: 2.0, ry: 0.5, rz: 0 },
    { f: 1466, scale: 1.03, x: 0, y: -8, rx: 2.2, ry: 0, rz: 0 },
    { f: 1810, scale: 1.04, x: 0, y: -6, rx: 2.2, ry: 0, rz: 0, ease: 'cushioned' },
  ];

  const probT = easeOutQuart(prog(frame, 90, 18));
  const expLeftT = easeOutQuart(prog(frame, 411, 16));
  const expRightT = easeOutQuart(prog(frame, 557, 16));

  // Transition bottom area cleanly from Eval (f=1065..1455) to Mnemonic (f=1466..1830)
  const evalExit = easeInOutCubic(prog(frame, 1445, 22));
  const evalLeftT = easeOutQuart(prog(frame, 1065, 16)) * (1 - evalExit);
  const evalRightT = easeOutQuart(prog(frame, 1240, 16)) * (1 - evalExit);
  const verdictT = easeOutCubic(prog(frame, 1385, 14)) * (1 - evalExit);

  const mnemonicT = easeOutQuart(prog(frame, 1470, 18));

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
            top: 96,
          }}
        >
          {/* Scene Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                题型 1 · 手把手造反例
              </div>
              <div style={{ marginTop: 4, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
                2×2 对角错位赋值法
              </div>
            </div>
            <div style={{ opacity: probT }}>
              <Tex math="D = \{a,\, b\}" size={36} color={PAPER.accent} />
            </div>
          </div>

          {/* Problem Statement */}
          <div
            style={{
              marginTop: 18,
              padding: '16px 24px',
              borderRadius: 10,
              backgroundColor: PAPER.card,
              border: `1.5px solid ${PAPER.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              opacity: probT,
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.muted }}>
              证不等值：
            </span>
              <Tex
                math="\exists x(P(x)\land Q(x)) \;\mathrel{\rlap{\hskip 0.68em /}\Longleftrightarrow}\; \exists x P(x)\land \exists x Q(x)"
                size={34}
                color={PAPER.ink}
              />
          </div>

          {/* Step 1: Quantifier Expansions */}
          <div
            style={{
              marginTop: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 22px',
                borderRadius: 10,
                backgroundColor: 'rgba(23, 23, 23, 0.035)',
                border: `1px solid ${PAPER.rule}`,
                opacity: expLeftT,
                transform: `translateX(${lerp(-16, 0, expLeftT).toFixed(1)}px)`,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                左式展开
              </span>
              <Tex math="\big(P(a)\land Q(a)\big)\lor\big(P(b)\land Q(b)\big)" size={34} color={PAPER.ink} />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 22px',
                borderRadius: 10,
                backgroundColor: 'rgba(23, 23, 23, 0.035)',
                border: `1px solid ${PAPER.rule}`,
                opacity: expRightT,
                transform: `translateX(${lerp(-16, 0, expRightT).toFixed(1)}px)`,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                右式展开
              </span>
              <Tex math="\big(P(a)\lor P(b)\big)\land\big(Q(a)\lor Q(b)\big)" size={34} color={PAPER.ink} />
            </div>
          </div>

          {/* Step 2: 2x2 Diagonal Mismatch Matrix (Hero Centerpiece) */}
          {frame >= 696 && (
            <div style={{ marginTop: 24 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                  opacity: easeOutCubic(prog(frame, 700, 14)),
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                  万能赋值：主对角亮红 1 · 副对角暗 0
                </span>
                <Tex math="(1, 0)\;/\;(0, 1)" size={28} color={PAPER.muted} />
              </div>

              <DiagonalMatrix2x2
                surface="paper"
                frame={frame}
                enterF={700}
                cornerTex="D=\{a,b\}"
                colLabelsTex={['x = a', 'x = b']}
                rowLabelsTex={['P(x)', 'Q(x)']}
                cells={[
                  [1, 0],
                  [0, 1],
                ]}
                cellRevealF={[
                  [781, 825],
                  [874, 916],
                ]}
                highlightMode={frame >= 957 ? 'diagonal' : 'none'}
                highlightStartF={957}
                cellSubTex={[
                  ['P(a)=1', 'P(b)=0'],
                  ['Q(a)=0', 'Q(b)=1'],
                ]}
                compact
              />
            </div>
          )}

          {/* Bottom Slot: Phase B Substitution & Verdict vs Phase C Universal Mnemonic */}
          <div style={{ position: 'relative', marginTop: 24, minHeight: 290 }}>
            {/* Phase B: Substitute values */}
            {frame >= 1060 && evalExit < 0.99 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  style={{
                    padding: '16px 24px',
                    borderRadius: 10,
                    backgroundColor: PAPER.card,
                    border: `1.5px solid ${PAPER.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: evalLeftT,
                    transform: `translateY(${lerp(14, 0, evalLeftT).toFixed(1)}px)`,
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                    左式代值
                  </span>
                  <Tex math="(1\land 0)\lor(0\land 1) = 0 \;\;(\text{假})" size={36} color={PAPER.accent} />
                </div>

                <div
                  style={{
                    padding: '16px 24px',
                    borderRadius: 10,
                    backgroundColor: PAPER.card,
                    border: `1.5px solid ${PAPER.ink}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: evalRightT,
                    transform: `translateY(${lerp(14, 0, evalRightT).toFixed(1)}px)`,
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.ink }}>
                    右式代值
                  </span>
                  <Tex math="(1\lor 0)\land(0\lor 1) = 1 \;\;(\text{真})" size={36} color={PAPER.ink} />
                </div>

                {frame >= 1380 && (
                  <div
                    style={{
                      marginTop: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 16,
                      opacity: verdictT,
                    }}
                  >
                    <Tex math="0 \neq 1" size={42} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.ink }}>
                      一真一假，不逻辑等值！
                    </span>
                    <HandCheck size={42} frame={frame} startF={1395} color={PAPER.accent} />
                  </div>
                )}
              </div>
            )}

            {/* Phase C: Universal Mnemonic Banner */}
            {frame >= 1466 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 0,
                  padding: '24px 30px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  border: `2px solid ${PAPER.accent}`,
                  opacity: mnemonicT,
                  transform: `translateY(${lerp(18, 0, mnemonicT).toFixed(1)}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                  考场通杀口诀
                </div>
                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <Tex math="\exists \text{ 对 } \land" size={36} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                      拆不开，
                    </span>
                    <Tex math="\forall \text{ 对 } \lor" size={36} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                      也拆不开！
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 28,
                      fontWeight: 700,
                      color: PAPER.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span>统统用同一个</span>
                    <span style={{ color: PAPER.accent }}>对角错位</span>
                    <Tex math="(1,0\;/\;0,1)" size={32} color={PAPER.accent} />
                    <span>一招秒杀！</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
