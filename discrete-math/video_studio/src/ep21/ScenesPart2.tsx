import React from 'react';
import { staticFile } from 'remotion';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { CameraKeyframe, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandCross,
  HandOval,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  CommutativeSquare,
  OntoCounterDiagram,
  StepProofCard,
} from './GroupHomoPrimitives';
import type { Ep21SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — HOMOMORPHISM 4-LEVEL TYPES (Obsidian Lab, 0..1690f)
 * Phase A (0..682):    Core equation f(a*b) = f(a) o f(b) + 4-level ladder
 * Phase B (684..1244): Example A: f(x) = e^x (Isomorphism)
 * Phase C (1246..1690): Example B: g(k) = k mod 3 (Epimorphism, not injective)
 * ============================================================================ */
export const Scene04HomoTypes: React.FC<Ep21SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.3, rz: 0 },
    { f: 400, scale: 1.02, x: 0, y: 0, rx: 1.7, ry: 0.9, rz: 0 },
    { f: 688, scale: 1.03, x: -4, y: 4, rx: 1.9, ry: -1.0, rz: 0 },
    { f: 1250, scale: 1.03, x: 4, y: 0, rx: 2.0, ry: 1.1, rz: 0 },
    { f: durationFrames, scale: 1.01, x: 0, y: 0, rx: 1.0, ry: 0, rz: 0 },
  ];

  const pAOut = 1 - easeOutCubic(prog(frame, 668, 16));
  const pBIn = easeOutQuart(prog(frame, 684, 18));
  const pBOut = 1 - easeOutCubic(prog(frame, 1230, 16));
  const pCIn = easeOutQuart(prog(frame, 1246, 18));

  const levels = [
    {
      num: '01',
      name: '同态',
      cond: '保运算',
      detail: 'f(a * b) = f(a) \\circ f(b)',
      enterF: 402,
      highlight: false,
    },
    {
      num: '02',
      name: '单同态',
      cond: '同态 + 单射',
      detail: '\\text{不撞车 } (a\\neq b \\Rightarrow f(a)\\neq f(b))',
      enterF: 458,
      highlight: false,
    },
    {
      num: '03',
      name: '满同态',
      cond: '同态 + 满射',
      detail: '\\text{全覆盖 } (f(A) = B)',
      enterF: 528,
      highlight: false,
    },
    {
      num: '04',
      name: '同构',
      cond: '同态 + 单射 + 满射',
      detail: 'A \\cong B \\;\\text{（结构完全一样）}',
      enterF: 600,
      highlight: true,
    },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="zoom-dive"
        exitStyle="whip-right"
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 128,
          }}
        >
          {/* Scene Title Band */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
                题型 02
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SERIF,
                  fontSize: 48,
                  fontWeight: 800,
                  color: LAB.ink,
                }}
              >
                同态 4 级辨析与判定
              </div>
            </div>
            <Tex math="f: \langle A, * \rangle \to \langle B, \circ \rangle" size={28} color={LAB.gold} />
          </div>

          {/* PHASE A: Core equation + 4-Level Ladder */}
          {frame < 686 && (
            <div
              style={{
                marginTop: 28,
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
                opacity: pAOut,
              }}
            >
              {/* Hero Core Equation */}
              {frame >= 126 && (
                <div
                  style={{
                    padding: '20px 26px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(229, 75, 48, 0.13)',
                    border: `2px solid ${LAB.accent}`,
                    textAlign: 'center',
                    opacity: easeOutQuart(prog(frame, 128, 16)),
                  }}
                >
                  <Tex math="f(a * b) \;=\; f(a) \circ f(b)" size={52} color={LAB.ink} />
                </div>
              )}

              {/* Commutative Diagram */}
              {frame >= 248 && <CommutativeSquare frame={frame} enterF={250} />}

              {/* 4-Level Progression */}
              {frame >= 400 && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  {levels.map((lv) => {
                    const t = easeOutQuart(prog(frame, lv.enterF, 14));
                    return (
                      <div
                        key={lv.num}
                        style={{
                          padding: '15px 18px',
                          borderRadius: 12,
                          backgroundColor: lv.highlight
                            ? 'rgba(229, 75, 48, 0.16)'
                            : 'rgba(21, 23, 30, 0.88)',
                          border: lv.highlight
                            ? `2px solid ${LAB.accent}`
                            : `1px solid ${LAB.ruleStrong}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                          opacity: t,
                          transform: `translateY(${lerp(12, 0, t).toFixed(1)}px)`,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                          <span
                            style={{
                              fontFamily: FONT_SERIF,
                              fontSize: 30,
                              fontWeight: 800,
                              color: lv.highlight ? LAB.accent : LAB.ink,
                            }}
                          >
                            {lv.num} · {lv.name}
                          </span>
                          <span
                            style={{
                              fontFamily: FONT_SANS,
                              fontSize: 21,
                              fontWeight: 600,
                              color: lv.highlight ? LAB.gold : LAB.muted,
                            }}
                          >
                            {lv.cond}
                          </span>
                        </div>
                        <Tex math={lv.detail} size={23} color={lv.highlight ? LAB.ink : LAB.muted} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PHASE B: Example A — Isomorphism f(x) = e^x */}
          {frame >= 682 && frame < 1248 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
                opacity: pBIn * pBOut,
                transform: `translateY(${lerp(16, 0, pBIn).toFixed(1)}px)`,
              }}
            >
              {/* Mapping Header */}
              <div
                style={{
                  padding: '22px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(21, 23, 30, 0.90)',
                  border: `1.5px solid ${LAB.gold}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                    例 A · 实数加法 → 正实数乘法
                  </span>
                  <Tex math="f(x) = e^x" size={38} color={LAB.accent} />
                </div>
                <div style={{ textAlign: 'center', paddingTop: 6 }}>
                  <Tex
                    math="f: \langle \mathbb{R},\; + \rangle \;\longrightarrow\; \langle \mathbb{R}^+,\; \cdot \rangle"
                    size={38}
                    color={LAB.ink}
                  />
                </div>
              </div>

              {/* Check 1: Preserves Operation */}
              <StepProofCard
                surface="lab"
                frame={frame}
                enterF={866}
                stepNum="①"
                title="检查保运算"
                highlight
                checkF={1030}
              >
                <div style={{ textAlign: 'center', padding: '6px 0' }}>
                  <Tex
                    math="f(x + y) = e^{x + y} = e^x \cdot e^y = f(x) \cdot f(y)"
                    size={36}
                    color={LAB.ink}
                  />
                </div>
              </StepProofCard>

              {/* Check 2 & 3: Injective + Surjective */}
              {frame >= 1076 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 18,
                    opacity: easeOutQuart(prog(frame, 1078, 16)),
                  }}
                >
                  <div
                    style={{
                      padding: '18px 22px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.05)',
                      border: `1.5px solid ${LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                        ② 单射性
                      </span>
                      <HandCheck size={32} frame={frame} startF={1108} durF={12} color={LAB.accent} />
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>
                      严格单调递增
                    </div>
                    <Tex math="e^{x_1} = e^{x_2} \implies x_1 = x_2" size={26} color={LAB.ink} />
                  </div>

                  <div
                    style={{
                      padding: '18px 22px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.05)',
                      border: `1.5px solid ${LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                        ③ 满射性
                      </span>
                      <HandCheck size={32} frame={frame} startF={1156} durF={12} color={LAB.accent} />
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>
                      值域覆盖全体正实数
                    </div>
                    <Tex math="\forall y \in \mathbb{R}^+,\; x = \ln y" size={26} color={LAB.ink} />
                  </div>
                </div>
              )}

              {/* Verdict Banner */}
              {frame >= 1192 && (
                <div
                  style={{
                    padding: '20px 26px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(229, 75, 48, 0.18)',
                    border: `2px solid ${LAB.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 1194, 14)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 800, color: LAB.accent }}>
                    结论：同构（最高级 ✓）
                  </span>
                  <Tex math="\langle \mathbb{R}, + \rangle \;\cong\; \langle \mathbb{R}^+, \cdot \rangle" size={32} color={LAB.ink} />
                </div>
              )}
            </div>
          )}

          {/* PHASE C: Example B — Epimorphism g(k) = k mod 3 */}
          {frame >= 1244 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
                opacity: pCIn,
                transform: `translateY(${lerp(16, 0, pCIn).toFixed(1)}px)`,
              }}
            >
              {/* Mapping Header */}
              <div
                style={{
                  padding: '22px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(21, 23, 30, 0.90)',
                  border: `1.5px solid ${LAB.gold}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                    例 B · 整数加法 → 模 3 加法
                  </span>
                  <Tex math="g(k) = k \bmod 3" size={36} color={LAB.accent} />
                </div>
                <div style={{ textAlign: 'center', paddingTop: 6 }}>
                  <Tex
                    math="g: \langle \mathbb{Z},\; + \rangle \;\longrightarrow\; \langle \mathbb{Z}_3,\; \oplus_3 \rangle"
                    size={38}
                    color={LAB.ink}
                  />
                </div>
              </div>

              {/* Preserves Op + Surjective */}
              {frame >= 1394 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1.15fr 0.85fr',
                    gap: 18,
                    opacity: easeOutQuart(prog(frame, 1396, 16)),
                  }}
                >
                  <div
                    style={{
                      padding: '18px 22px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.05)',
                      border: `1.5px solid ${LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.gold }}>
                        ① 保运算
                      </span>
                      <HandCheck size={30} frame={frame} startF={1418} durF={12} color={LAB.accent} />
                    </div>
                    <Tex math="g(a+b) = g(a) \oplus_3 g(b)" size={28} color={LAB.ink} />
                  </div>

                  <div
                    style={{
                      padding: '18px 22px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.05)',
                      border: `1.5px solid ${LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.gold }}>
                        ② 满射
                      </span>
                      <HandCheck size={30} frame={frame} startF={1464} durF={12} color={LAB.accent} />
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.ink }}>
                      覆盖 <Tex math="\{0, 1, 2\}" size={28} color={LAB.ink} />
                    </div>
                  </div>
                </div>
              )}

              {/* Collision Counterexample: NOT Injective */}
              {frame >= 1536 && (
                <StepProofCard
                  surface="lab"
                  frame={frame}
                  enterF={1538}
                  stepNum="③"
                  title="单射失败（多对一撞车！）"
                  highlight
                  crossF={1575}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-around',
                      padding: '6px 0',
                    }}
                  >
                    <Tex math="g(0) = 0" size={36} color={LAB.ink} />
                    <Tex math="=" size={38} color={LAB.accent} />
                    <Tex math="g(3) = 0" size={36} color={LAB.ink} />
                    <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
                      但 <Tex math="0 \neq 3" size={30} color={LAB.accent} />
                    </span>
                  </div>
                </StepProofCard>
              )}

              {/* Verdict */}
              {frame >= 1612 && (
                <div
                  style={{
                    padding: '18px 26px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(229, 75, 48, 0.16)',
                    border: `2px solid ${LAB.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 1614, 14)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 800, color: LAB.accent }}>
                    结论：满同态（非同构）
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>满射 ✓ · 单射</span>
                    <HandCross size={28} frame={frame} startF={1628} durF={10} color={LAB.accent} />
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
 * SCENE 05 — ONTO HOMOMORPHISM PROOF (Warm Paper, 0..1390f)
 * Phase A (0..802):    Proof of f(e_A) = e_B (3 steps)
 * Phase B (804..1390): Red Box "Why Surjectivity?" + 1-line Inverse Proof
 * ============================================================================ */
export const Scene05OntoProof: React.FC<Ep21SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: 1.2, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: 0, rx: 1.6, ry: -0.9, rz: 0 },
    { f: 810, scale: 1.03, x: 0, y: 2, rx: 1.9, ry: 1.0, rz: 0 },
    { f: durationFrames, scale: 1.01, x: 0, y: 0, rx: 1.0, ry: 0, rz: 0 },
  ];

  const pAOut = 1 - easeOutCubic(prog(frame, 788, 16));
  const pBIn = easeOutQuart(prog(frame, 804, 18));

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
            top: 126,
          }}
        >
          {/* Scene Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                题型 03 · 满分证明
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontFamily: FONT_SERIF,
                  fontSize: 48,
                  fontWeight: 800,
                  color: PAPER.ink,
                }}
              >
                满同态保单位元与保逆元
              </div>
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={460} frame={frame} startF={18} durF={18} />
          </div>

          {/* PHASE A: Proof of f(e_A) = e_B */}
          {frame < 806 && (
            <div
              style={{
                marginTop: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
                opacity: pAOut,
              }}
            >
              {/* Given & Goal Strip */}
              {frame >= 130 && (
                <div
                  style={{
                    padding: '18px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(23, 23, 23, 0.05)',
                    border: `1px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    opacity: easeOutQuart(prog(frame, 132, 16)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.ink, lineHeight: 1.45 }}>
                    <strong>设</strong>{' '}
                    <Tex math="f: \langle A, * \rangle \to \langle B, \circ \rangle" size={30} color={PAPER.ink} />{' '}
                    是<strong style={{ color: PAPER.accent }}>满同态</strong>，
                    <Tex math="e_A" size={30} color={PAPER.ink} /> 为 <Tex math="A" size={28} color={PAPER.ink} /> 的单位元。
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
                    求证：<Tex math="f(e_A) = e_B" size={34} color={PAPER.accent} />（<Tex math="B" size={28} color={PAPER.accent} /> 的单位元）
                  </div>
                </div>
              )}

              {/* Step 1: Take arbitrary b in B */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={322}
                stepNum="①"
                title="任取目标集元素"
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 27, color: PAPER.ink }}>
                  任取 <Tex math="b \in B" size={34} color={PAPER.ink} /> ，只需证{' '}
                  <Tex math="b \circ f(e_A) = f(e_A) \circ b = b" size={32} color={PAPER.muted} />
                </div>
              </StepProofCard>

              {/* Step 2: Surjectivity key step */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={370}
                stepNum="②"
                title="亮出「满射」王牌（满分得分点！）"
                highlight
                checkF={468}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 600, color: PAPER.ink }}>
                    因为 <Tex math="f" size={30} color={PAPER.accent} /> 是<strong style={{ color: PAPER.accent }}>满射</strong>，必存在原像
                  </span>
                  <Tex math="\exists\, a \in A,\;\; f(a) = b" size={36} color={PAPER.accent} />
                </div>
              </StepProofCard>

              {/* Step 3: Computation */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={492}
                stepNum="③"
                title="代入 + 同态合并"
                checkF={745}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div style={{ position: 'relative' }}>
                    <Tex
                      math="b \circ f(e_A) = f(a) \circ f(e_A)"
                      size={35}
                      color={PAPER.ink}
                    />
                  </div>

                  {frame >= 620 && (
                    <div style={{ position: 'relative', opacity: easeOutCubic(prog(frame, 622, 14)) }}>
                      <Tex
                        math="= f(a * e_A) = f(a) = b"
                        size={38}
                        color={PAPER.accent}
                      />
                      {frame >= 648 && (
                        <HandOval
                          width={168}
                          height={54}
                          frame={frame}
                          startF={650}
                          durF={16}
                          color={PAPER.accent}
                          strokeWidth={3.5}
                          style={{ position: 'absolute', left: 32, top: -6 }}
                        />
                      )}
                    </div>
                  )}

                  {frame >= 728 && (
                    <div
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 24,
                        color: PAPER.muted,
                        opacity: easeOutCubic(prog(frame, 730, 14)),
                      }}
                    >
                      同理左乘 <Tex math="f(e_A) \circ b = b" size={28} color={PAPER.ink} /> ⟹{' '}
                      <strong style={{ color: PAPER.accent }}>
                        <Tex math="f(e_A) = e_B" size={30} color={PAPER.accent} /> 证毕！
                      </strong>
                    </div>
                  )}
                </div>
              </StepProofCard>
            </div>
          )}

          {/* PHASE B: Red-Box Why Surjectivity + 1-line Inverse Proof */}
          {frame >= 802 && (
            <div
              style={{
                marginTop: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
                opacity: pBIn,
                transform: `translateY(${lerp(16, 0, pBIn).toFixed(1)}px)`,
              }}
            >
              {/* Red-framed Critical Exam Question */}
              <div
                style={{
                  padding: '20px 24px 22px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  border: `2.5px solid ${PAPER.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 800, color: PAPER.accent }}>
                    考场必问：为什么必须「满射」？
                  </span>
                </div>

                <OntoCounterDiagram frame={frame} enterF={835} />

                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 26,
                    color: PAPER.ink,
                    lineHeight: 1.48,
                    textAlign: 'center',
                    opacity: easeOutCubic(prog(frame, 945, 16)),
                  }}
                >
                  若不满射，像集外的「局外人」<Tex math="b_0 \in B \setminus f(A)" size={28} color={PAPER.accent} />{' '}
                  <strong>没有原像 <Tex math="a" size={28} color={PAPER.accent} /></strong>，
                  <Tex math="f(e_A)" size={28} color={PAPER.ink} /> 管不到整个 <Tex math="B" size={28} color={PAPER.ink} />！
                </div>
              </div>

              {/* 1-Line Inverse Proof */}
              {frame >= 1038 && (
                <StepProofCard
                  surface="paper"
                  frame={frame}
                  enterF={1040}
                  stepNum="顺推"
                  title="1 行顺推保逆元"
                  highlight
                  checkF={1280}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                    <Tex
                      math="f(a) \circ f(a^{-1}) = f(a * a^{-1}) = f(e_A) = e_B"
                      size={32}
                      color={PAPER.ink}
                    />
                    {frame >= 1244 && (
                      <div
                        style={{
                          paddingTop: 10,
                          borderTop: `1px solid ${PAPER.rule}`,
                          width: '100%',
                          textAlign: 'center',
                          opacity: easeOutCubic(prog(frame, 1246, 14)),
                        }}
                      >
                        <Tex
                          math="\Longrightarrow\;\;\; f(a^{-1}) = [f(a)]^{-1}"
                          size={38}
                          color={PAPER.accent}
                        />
                      </div>
                    )}
                  </div>
                </StepProofCard>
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
 * SCENE 06 — QUIZ HOLD: 结尾 3 道阶梯自测题 (local 0..640f, FREEZE_LOCAL = 570 -> 70f hold)
 * Strict Safe Zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep21SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 570;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -0.9, rz: 0 },
    { f: 120, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 360, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      body: (
        <>
          在群 <Tex math="\langle \mathbb{Z}_6, \oplus_6 \rangle" size={30} color={PAPER.ink} />（单位元{' '}
          <Tex math="0" size={30} color={PAPER.ink} />）中，直接写出元素{' '}
          <Tex math="2" size={31} color={PAPER.accent} /> 与{' '}
          <Tex math="3" size={31} color={PAPER.accent} /> 的阶。
        </>
      ),
      enterF: 68,
    },
    {
      idx: '02',
      tag: '拉格朗日找子群',
      body: (
        <>
          写出 <Tex math="\langle \mathbb{Z}_6, \oplus_6 \rangle" size={30} color={PAPER.ink} /> 的全部子群（提示：
          <Tex math="|G| = 6" size={29} color={PAPER.accent} />，约数为{' '}
          <Tex math="1, 2, 3, 6" size={29} color={PAPER.muted} />）。
        </>
      ),
      enterF: 204,
    },
    {
      idx: '03',
      tag: '同态分类',
      body: (
        <>
          判断映射 <Tex math="f: \langle \mathbb{Z}, + \rangle \to \langle 2\mathbb{Z}, + \rangle" size={29} color={PAPER.ink} />，
          <Tex math="f(k) = 2k" size={30} color={PAPER.accent} /> 是同态、单同态、满同态还是同构？
        </>
      ),
      enterF: 324,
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
            <HandUnderline width={460} frame={f} startF={18} durF={20} />
          </div>

          <div style={{ marginTop: 42, display: 'flex', flexDirection: 'column', gap: 34 }}>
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
                      lineHeight: 1.56,
                    }}
                  >
                    {q.body}
                  </div>
                </div>
              );
            })}
          </div>

          {f >= 464 && (
            <div
              style={{
                marginTop: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 468, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: PAPER.soft }}>
                子群 · 元素阶 · 同态同构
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
