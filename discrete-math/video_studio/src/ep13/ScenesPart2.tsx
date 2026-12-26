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
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCross,
  HandOval,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  ModRingStrip,
  PairPlaneDiagram,
  StepProofCard,
} from './RingFieldPrimitives';
import { Ep13SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — ZERO DIVISORS & UNITS: Z_6 vs Z_5 & R x R (local 0..1500f, Lab)
 * ============================================================================ */
export const Scene04ZeroDivisors: React.FC<Ep13SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 12, rx: 2.4, ry: -1.0, rz: 0 },
    { f: 440, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 770, scale: 1.03, x: 0, y: -4, rx: 2.0, ry: -0.5, rz: 0 },
    { f: 1500, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  // Phase A (0..766): Ex 2A Z_6 vs Z_5 + prime criterion
  // Phase B (768..1500): Ex 2B R x R componentwise pair ring
  const pAOut = easeInOutCubic(prog(frame, 750, 18));
  const pAOp = 1 - pAOut;
  const pBIn = easeOutQuart(prog(frame, 768, 18));

  const z6Tiles = [
    { val: 0, role: 'zero' as const, subLabel: '零元' },
    { val: 1, role: 'unit' as const, subLabel: '可逆' },
    { val: 2, role: 'zd' as const, subLabel: '零因子' },
    { val: 3, role: 'zd' as const, subLabel: '零因子' },
    { val: 4, role: 'zd' as const, subLabel: '零因子' },
    { val: 5, role: 'unit' as const, subLabel: '可逆' },
  ];

  const z5Tiles = [
    { val: 0, role: 'zero' as const, subLabel: '零元' },
    { val: 1, role: 'unit' as const, subLabel: '逆=1' },
    { val: 2, role: 'unit' as const, subLabel: '逆=3' },
    { val: 3, role: 'unit' as const, subLabel: '逆=2' },
    { val: 4, role: 'unit' as const, subLabel: '逆=4' },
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
            top: 94,
          }}
        >
          {/* Scene Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, color: LAB.accent }}>
                题型 2 · 抓零因子与可逆元
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
                双例秒判是不是域
              </div>
            </div>
            <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.gold }}>
              {frame < 766 ? '例 2A · 模算术' : '例 2B · 实数对环'}
            </span>
          </div>

          {/* PHASE A: Z_6 vs Z_5 */}
          {pAOp > 0.01 && (
            <div
              style={{
                marginTop: 28,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
                opacity: pAOp,
                transform: `translateY(${(pAOut * -20).toFixed(1)}px)`,
              }}
            >
              <ModRingStrip
                frame={frame}
                titleTex="\mathbb{Z}_6"
                subtitle="合数模 · 含零因子"
                tiles={z6Tiles}
                enterF={124}
                classifyF={254}
                verdictText="非域"
                verdictF={365}
                isField={false}
                equationTex="2\cdot 3 \equiv 0,\; 4\cdot 3 \equiv 0 \pmod 6 \;\Rightarrow\; \text{零因子 } \{2,3,4\},\; \text{可逆 } \{1,5\}"
              />

              <ModRingStrip
                frame={frame}
                titleTex="\mathbb{Z}_5"
                subtitle="素数模 · 全员可逆"
                tiles={z5Tiles}
                enterF={430}
                classifyF={482}
                verdictText="是域"
                verdictF={575}
                isField={true}
                equationTex="\text{无零因子},\quad 2 \cdot 3 \equiv 1,\quad 4 \cdot 4 \equiv 1 \pmod 5"
              />

              {frame >= 616 && (
                <div
                  style={{
                    padding: '20px 26px',
                    borderRadius: 12,
                    borderLeft: `5px solid ${LAB.gold}`,
                    borderTop: `1px solid ${LAB.gold}`,
                    borderRight: `1px solid ${LAB.rule}`,
                    borderBottom: `1px solid ${LAB.rule}`,
                    backgroundColor: 'rgba(215, 179, 108, 0.09)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 618, 16)),
                    transform: `translateY(${lerp(14, 0, easeOutQuart(prog(frame, 618, 16))).toFixed(1)}px)`,
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.gold }}>
                    考场秒判口诀
                  </span>
                  <Tex math="\mathbb{Z}_n \text{ 是域} \iff n \text{ 是素数}" size={40} color={LAB.ink} />
                </div>
              )}
            </div>
          )}

          {/* PHASE B: R x R Pair Ring */}
          {frame >= 766 && (
            <div
              style={{
                marginTop: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                opacity: pBIn,
                transform: `translateY(${lerp(18, 0, pBIn).toFixed(1)}px)`,
              }}
            >
              {/* Definition bar */}
              <div
                style={{
                  padding: '16px 22px',
                  borderRadius: 10,
                  border: `1px solid ${LAB.ruleStrong}`,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <Tex math="\langle \mathbb{R} \times \mathbb{R},\, \oplus,\, \odot \rangle" size={32} color={LAB.gold} />
                  <Tex math="(a, b) \odot (c, d) = (ac,\, bd)" size={32} color={LAB.ink} />
                </div>
                {frame >= 918 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 32,
                      fontFamily: FONT_SANS,
                      fontSize: 23,
                      color: LAB.muted,
                      opacity: easeOutCubic(prog(frame, 920, 14)),
                    }}
                  >
                    <span>
                      零元 <Tex math="(0, 0)" size={27} color={LAB.ink} />
                    </span>
                    <span>
                      幺元 <Tex math="(1, 1)" size={27} color={LAB.gold} />
                    </span>
                  </div>
                )}
              </div>

              {/* Coordinate plane diagram */}
              <PairPlaneDiagram
                frame={frame}
                enterF={810}
                unitsF={1059}
                zdF={1190}
              />

              {/* Classification summary rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {frame >= 1058 && (
                  <div
                    style={{
                      padding: '14px 20px',
                      borderRadius: 10,
                      borderLeft: `4px solid ${LAB.gold}`,
                      backgroundColor: 'rgba(215, 179, 108, 0.075)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 1059, 14)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: LAB.gold }}>
                      可逆元
                    </span>
                    <Tex
                      math="\{(a,b) \mid a \neq 0 \text{ 且 } b \neq 0\},\ \text{逆元 } (1/a,\, 1/b)"
                      size={26}
                      color={LAB.ink}
                    />
                  </div>
                )}

                {frame >= 1190 && (
                  <div
                    style={{
                      padding: '14px 20px',
                      borderRadius: 10,
                      borderLeft: `4px solid ${LAB.accent}`,
                      backgroundColor: 'rgba(229, 75, 48, 0.095)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      opacity: easeOutCubic(prog(frame, 1192, 14)),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                        零因子
                      </span>
                      <Tex
                        math="\{(a,0)\ (a\neq 0)\} \cup \{(0,b)\ (b\neq 0)\}"
                        size={26}
                        color={LAB.ink}
                      />
                    </div>
                    {frame >= 1250 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          opacity: easeOutCubic(prog(frame, 1252, 14)),
                        }}
                      >
                        <Tex math="(a, 0) \odot (0, b) = (0, 0)" size={28} color={LAB.accent} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontFamily: FONT_SERIF, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
                            有零因子 · 必非域
                          </span>
                          <HandCross size={28} frame={frame} startF={1395} durF={10} color={LAB.accent} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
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
 * SCENE 05 — NON-ABELIAN GROUP 5-STEP TEMPLATE (local 0..1380f, Warm Paper)
 * ============================================================================ */
export const Scene05NonAbelian: React.FC<Ep13SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -0.9, rz: 0 },
    { f: 450, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.4, rz: 0 },
    { f: 860, scale: 1.03, x: 0, y: -4, rx: 2.0, ry: -0.5, rz: 0 },
    { f: 1380, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  // Phase A (0..856): Steps 1-4 (prove Group)
  // Phase B (856..1380): Step 5 (non-abelian counterexample) + left-comp transfer
  const pAOut = easeInOutCubic(prog(frame, 840, 18));
  const pAOp = 1 - pAOut;
  const pBIn = easeOutQuart(prog(frame, 858, 18));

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
            top: 94,
          }}
        >
          {/* Scene Title */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, color: PAPER.accent }}>
            题型 3 · 非阿贝尔群 5 步模板
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
            先 4 步证群，第 5 步举反例
          </div>

          {/* Persistent Matrix Group definition */}
          <div
            style={{
              marginTop: 18,
              padding: '14px 22px',
              borderRadius: 10,
              border: `1.5px solid ${PAPER.ruleStrong}`,
              backgroundColor: PAPER.card,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: easeOutQuart(prog(frame, 118, 16)),
            }}
          >
            <Tex
              math="G = \left\{ \begin{pmatrix} a & b \\ 0 & 1 \end{pmatrix} \;\middle|\; a, b \in \mathbb{R},\; a \neq 0 \right\}"
              size={34}
              color={PAPER.ink}
            />
          </div>

          {/* PHASE A: Steps 1-4 */}
          {pAOp > 0.01 && (
            <div
              style={{
                marginTop: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                opacity: pAOp,
                transform: `translateY(${(pAOut * -20).toFixed(1)}px)`,
              }}
            >
              {/* Step 1: Closure */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={284}
                stepNum="①"
                title="封闭性"
                checkF={418}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <Tex
                    math="\begin{pmatrix}a&b\\0&1\end{pmatrix}\begin{pmatrix}c&d\\0&1\end{pmatrix} = \begin{pmatrix}ac & ad+b \\ 0 & 1\end{pmatrix}"
                    size={28}
                    color={PAPER.ink}
                  />
                  {frame >= 380 && (
                    <span style={{ opacity: easeOutCubic(prog(frame, 382, 12)) }}>
                      <Tex math="ac \neq 0 \implies \in G" size={28} color={PAPER.accent} />
                    </span>
                  )}
                </div>
              </StepProofCard>

              {/* Step 2: Associativity */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={440}
                stepNum="②"
                title="结合律"
                checkF={516}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>
                    矩阵乘法天然满足结合律
                  </span>
                  <Tex math="(AB)C = A(BC)" size={32} color={PAPER.ink} />
                </div>
              </StepProofCard>

              {/* Step 3: Identity */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={543}
                stepNum="③"
                title="单位元"
                checkF={620}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex
                    math="E = \begin{pmatrix}1 & 0 \\ 0 & 1\end{pmatrix} \in G \quad (1 \neq 0)"
                    size={30}
                    color={PAPER.ink}
                  />
                  <Tex math="AE = EA = A" size={29} color={PAPER.muted} />
                </div>
              </StepProofCard>

              {/* Step 4: Inverse */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={642}
                stepNum="④"
                title="逆元（必验 ∈ G）"
                highlight
                checkF={818}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <Tex
                    math="A^{-1} = \begin{pmatrix}1/a & -b/a \\ 0 & 1\end{pmatrix}"
                    size={31}
                    color={PAPER.accent}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <Tex math="1/a \neq 0 \implies A^{-1} \in G" size={26} color={PAPER.ink} />
                    <Tex math="A A^{-1} = A^{-1} A = E" size={24} color={PAPER.muted} />
                  </div>
                </div>
              </StepProofCard>
            </div>
          )}

          {/* PHASE B: Step 5 Counterexample + Left-Composition Tip */}
          {frame >= 856 && (
            <div
              style={{
                marginTop: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
                opacity: pBIn,
                transform: `translateY(${lerp(18, 0, pBIn).toFixed(1)}px)`,
              }}
            >
              {/* Recap strip */}
              <div
                style={{
                  padding: '10px 20px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(23, 23, 23, 0.055)',
                  border: `1px solid ${PAPER.rule}`,
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  color: PAPER.muted,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>① 封闭 ✓</span>
                <span>② 结合 ✓</span>
                <span>③ 单位元 ✓</span>
                <span>④ 逆元 ✓</span>
                <span style={{ color: PAPER.ink, fontWeight: 700 }}>已证成群</span>
              </div>

              {/* Step 5: Non-Abelian Counterexample */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={859}
                stepNum="⑤"
                title="反例证非阿贝尔（1 组就够！）"
                highlight
                checkF={1115}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
                    <Tex math="A = \begin{pmatrix} 2 & 1 \\ 0 & 1 \end{pmatrix}" size={34} color={PAPER.ink} />
                    <Tex math="B = \begin{pmatrix} 1 & 3 \\ 0 & 1 \end{pmatrix}" size={34} color={PAPER.ink} />
                  </div>

                  {frame >= 990 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-around',
                        paddingTop: 10,
                        borderTop: `1px solid ${PAPER.rule}`,
                        opacity: easeOutCubic(prog(frame, 992, 14)),
                      }}
                    >
                      <div style={{ position: 'relative' }}>
                        <Tex math="AB = \begin{pmatrix} 2 & 7 \\ 0 & 1 \end{pmatrix}" size={36} color={PAPER.accent} />
                        {frame >= 1045 && (
                          <HandOval
                            width={44}
                            height={42}
                            frame={frame}
                            startF={1046}
                            durF={14}
                            color={PAPER.accent}
                            strokeWidth={3.5}
                            style={{ position: 'absolute', right: 14, top: 0 }}
                          />
                        )}
                      </div>

                      <Tex math="\neq" size={44} color={PAPER.accent} />

                      <div style={{ position: 'relative', opacity: easeOutCubic(prog(frame, 1075, 14)) }}>
                        <Tex math="BA = \begin{pmatrix} 2 & 4 \\ 0 & 1 \end{pmatrix}" size={36} color={PAPER.ink} />
                        {frame >= 1090 && (
                          <HandOval
                            width={44}
                            height={42}
                            frame={frame}
                            startF={1090}
                            durF={14}
                            color={PAPER.accent}
                            strokeWidth={3.5}
                            style={{ position: 'absolute', right: 14, top: 0 }}
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {frame >= 1110 && (
                    <div
                      style={{
                        textAlign: 'center',
                        fontFamily: FONT_SERIF,
                        fontSize: 30,
                        fontWeight: 700,
                        color: PAPER.accent,
                        opacity: easeOutCubic(prog(frame, 1112, 14)),
                      }}
                    >
                      7 ≠ 4，不满足交换律 → <Tex math="\langle G, \cdot \rangle" size={30} color={PAPER.accent} /> 是非阿贝尔群 ✓
                    </div>
                  )}
                </div>
              </StepProofCard>

              {/* Bottom Transfer Banner: Linear Function Left-Composition */}
              {frame >= 1172 && (
                <div
                  style={{
                    padding: '20px 24px',
                    borderRadius: 12,
                    borderLeft: `5px solid ${PAPER.accent}`,
                    borderTop: `1px solid ${PAPER.accent}`,
                    borderRight: `1px solid ${PAPER.rule}`,
                    borderBottom: `1px solid ${PAPER.rule}`,
                    backgroundColor: 'rgba(217, 68, 41, 0.075)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    opacity: easeOutQuart(prog(frame, 1174, 16)),
                    transform: `translateY(${lerp(16, 0, easeOutQuart(prog(frame, 1174, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                      考场一行点通 · 一次函数左复合群
                    </span>
                    <Tex math="(f \circ g)(x) = g(f(x))" size={32} color={PAPER.accent} />
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.ink, lineHeight: 1.45 }}>
                    完全同一套 5 步模板！做左复合切记：<strong style={{ color: PAPER.accent }}>先算左边，再喂右边</strong>！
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
 * SCENE 06 — QUIZ HOLD: 结尾阶梯 3 题 (local 0..600f, FREEZE_LOCAL = 530 -> 70f hold)
 * Strict Safe Zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep13SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 530;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -0.9, rz: 0 },
    { f: 120, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 340, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      body: (
        <>
          找出 <Tex math="\mathbb{Z}_8" size={32} color={PAPER.accent} /> 中全部的零因子与乘法可逆元，并判断{' '}
          <Tex math="\mathbb{Z}_8" size={32} color={PAPER.ink} /> 是否为域。
        </>
      ),
      enterF: 68,
    },
    {
      idx: '02',
      tag: '自定义环避坑',
      body: (
        <>
          在 <Tex math="\langle \mathbb{Z}, \oplus, \odot \rangle" size={30} color={PAPER.ink} />（
          <Tex math="a\oplus b = a+b+1,\; a\odot b = ab+a+b" size={27} color={PAPER.muted} />）中，写出{' '}
          <Tex math="2" size={31} color={PAPER.accent} /> 的加法逆元，并验证{' '}
          <Tex math="2" size={31} color={PAPER.accent} /> 是否有乘法逆元。
        </>
      ),
      enterF: 190,
    },
    {
      idx: '03',
      tag: '实数对环判别',
      body: (
        <>
          在分量乘法环 <Tex math="\langle \mathbb{R}\times\mathbb{R}, \oplus, \odot \rangle" size={30} color={PAPER.ink} /> 中，判断{' '}
          <Tex math="(3, 0)" size={31} color={PAPER.accent} /> 与{' '}
          <Tex math="(3, -2)" size={31} color={PAPER.accent} /> 谁是零因子、谁是可逆元，并写出理由或逆元。
        </>
      ),
      enterF: 312,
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
        breathIntensity={f >= 330 ? 0 : 0.7}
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

          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 32 }}>
            {quizzes.map((q) => {
              const t = easeOutQuart(prog(f, q.enterF, 18));
              return (
                <div
                  key={q.idx}
                  style={{
                    paddingBottom: 24,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 31, fontWeight: 700, color: PAPER.accent }}>
                      {q.idx}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: PAPER.muted }}>
                      {q.tag}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_SERIF,
                      fontSize: 30,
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

          {f >= 432 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 436, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: PAPER.soft }}>
                环域零因子 · 非阿贝尔群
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
