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
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { ProofStepBlock } from './AlgebraPrimitives';
import { Ep10SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — CUSTOM GROUP PROOF PART 1: Steps 1-3 (local 0..1360f, Obsidian Lab)
 * ============================================================================ */
export const Scene04CustomPart1: React.FC<Ep10SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 14, rx: 2.6, ry: -1.0, rz: 0 },
    { f: 360, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 920, scale: 1.02, x: 0, y: -10, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 1360, scale: 1.02, x: 0, y: -12, rx: 1.8, ry: 0, rz: 0 },
  ];

  const probT = easeOutQuart(prog(frame, 182, 18));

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
            top: 102,
          }}
        >
          {/* Scene title */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
            动作 2 · 期末压轴大题（1–3 步）
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
            自定义运算证群 · 5 步模板
          </div>

          {/* Problem statement bar */}
          <div
            style={{
              marginTop: 22,
              padding: '18px 24px',
              borderRadius: 10,
              border: `1px solid ${LAB.ruleStrong}`,
              backgroundColor: 'rgba(243, 239, 231, 0.045)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              opacity: frame >= 165 ? probT : 0.25,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                设 <Tex math="S = \mathbb{R} \setminus \{-1\}" size={32} color={LAB.gold} />
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                定义 <Tex math="a * b = a + b + ab" size={34} color={LAB.ink} />
              </span>
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
              证明 <Tex math="\langle S,\, * \rangle" size={30} color={LAB.accent} /> 是阿贝尔群。
            </div>
          </div>

          {/* Proof Steps 1 - 3 */}
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Step 1: Closure (Head Trap #1) */}
            <ProofStepBlock
              surface="lab"
              frame={frame}
              enterF={363}
              stepNum="①"
              title="封闭性"
              warningTag="头号漏分点 · 90% 忘写！"
              highlightTrap
              checkF={883}
            >
              <div style={{ position: 'relative' }}>
                {frame >= 380 && (
                  <HandOval
                    width={168}
                    height={54}
                    frame={frame}
                    startF={382}
                    durF={18}
                    color={LAB.accent}
                    strokeWidth={3.8}
                    style={{ position: 'absolute', left: -10, top: -64 }}
                  />
                )}
                {frame >= 474 && (
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 24,
                      color: LAB.muted,
                      opacity: easeOutCubic(prog(frame, 478, 14)),
                    }}
                  >
                    要证：<Tex math="a \neq -1,\ b \neq -1 \implies a * b \neq -1" size={28} color={LAB.ink} />
                  </div>
                )}
                {frame >= 604 && (
                  <div
                    style={{
                      marginTop: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      opacity: easeOutCubic(prog(frame, 608, 14)),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: LAB.gold }}>
                        神来一笔
                      </span>
                      <Tex math="a * b + 1 = a + b + ab + 1" size={34} color={LAB.ink} />
                    </div>
                    {frame >= 700 && (
                      <div
                        style={{
                          paddingLeft: 104,
                          opacity: easeOutCubic(prog(frame, 702, 14)),
                        }}
                      >
                        <Tex math="= (a + 1)(b + 1) \neq 0" size={38} color={LAB.accent} />
                      </div>
                    )}
                    {frame >= 815 && (
                      <div
                        style={{
                          paddingLeft: 104,
                          opacity: easeOutCubic(prog(frame, 820, 14)),
                        }}
                      >
                        <Tex math="\implies a * b \neq -1 \implies a * b \in S" size={32} color={LAB.gold} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </ProofStepBlock>

            {/* Step 2: Associativity */}
            <ProofStepBlock
              surface="lab"
              frame={frame}
              enterF={926}
              stepNum="②"
              title="结合律"
              checkF={1090}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Tex math="(a * b) * c = (a + b + ab) * c" size={31} color={LAB.muted} />
                <div style={{ opacity: easeOutCubic(prog(frame, 995, 16)) }}>
                  <Tex math="= a + b + c + ab + bc + ac + abc = a * (b * c)" size={32} color={LAB.ink} />
                </div>
              </div>
            </ProofStepBlock>

            {/* Step 3: Commutativity */}
            <ProofStepBlock
              surface="lab"
              frame={frame}
              enterF={1138}
              stepNum="③"
              title="交换律"
              checkF={1309}
            >
              <Tex math="a * b = a + b + ab = b + a + ba = b * a" size={34} color={LAB.ink} />
            </ProofStepBlock>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — CUSTOM GROUP PROOF PART 2: Steps 4-5 (local 0..1200f, Warm Paper)
 * ============================================================================ */
export const Scene05CustomPart2: React.FC<Ep10SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 220, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 760, scale: 1.03, x: 0, y: -12, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 1200, scale: 1.02, x: 0, y: -10, rx: 1.8, ry: 0, rz: 0 },
  ];

  const trap2T = easeOutQuart(prog(frame, 766, 18));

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
            top: 104,
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                证群后 2 步 · 列方程，绝不靠猜
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
                求单位元 <Tex math="e" size={48} color={PAPER.accent} /> 与逆元 <Tex math="a^{-1}" size={46} color={PAPER.accent} />
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              paddingBottom: 14,
              borderBottom: `1px solid ${PAPER.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Tex math="S = \mathbb{R} \setminus \{-1\}" size={28} color={PAPER.muted} />
            <Tex math="a * b = a + b + ab" size={28} color={PAPER.muted} />
          </div>

          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Step 4: Identity e */}
            <ProofStepBlock
              surface="paper"
              frame={frame}
              enterF={153}
              stepNum="④"
              title="求单位元"
              checkF={472}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {frame >= 200 && (
                  <div style={{ opacity: easeOutCubic(prog(frame, 204, 14)) }}>
                    <Tex math="a * e = a \implies a + e + ae = a" size={34} color={PAPER.ink} />
                  </div>
                )}
                {frame >= 274 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 14,
                      opacity: easeOutCubic(prog(frame, 278, 14)),
                    }}
                  >
                    <Tex math="e(1 + a) = 0" size={38} color={PAPER.ink} />
                    {frame >= 362 && (
                      <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                        因 <Tex math="1 + a \neq 0" size={28} color={PAPER.accent} />
                      </span>
                    )}
                  </div>
                )}
                {frame >= 424 && (
                  <div style={{ opacity: easeOutCubic(prog(frame, 428, 14)) }}>
                    <Tex math="\implies e = 0 \in S" size={40} color={PAPER.accent} />
                  </div>
                )}
              </div>
            </ProofStepBlock>

            {/* Step 5: Inverse a^{-1} + Head Trap #2 */}
            <ProofStepBlock
              surface="paper"
              frame={frame}
              enterF={522}
              stepNum="⑤"
              title="求逆元"
              warningTag={frame >= 766 ? '第 2 个头号漏分点！' : undefined}
              highlightTrap={frame >= 766}
              checkF={1115}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Tex math="a * x = e = 0 \implies a + x + ax = 0" size={33} color={PAPER.ink} />
                {frame >= 632 && (
                  <div style={{ opacity: easeOutCubic(prog(frame, 636, 16)), paddingTop: 4 }}>
                    <Tex math="x(1 + a) = -a \implies a^{-1} = \dfrac{-a}{1 + a}" size={38} color={PAPER.ink} />
                  </div>
                )}

                {/* Head Trap #2 verification box */}
                {frame >= 764 && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: '16px 20px',
                      borderRadius: 10,
                      border: `1.5px solid ${PAPER.accent}`,
                      backgroundColor: 'rgba(217, 68, 41, 0.08)',
                      opacity: trap2T,
                      transform: `translateY(${lerp(12, 0, trap2T).toFixed(1)}px)`,
                    }}
                  >
                    <div
                      style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent, display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        <span>别直接收笔！必验</span>
                        <span style={{ position: 'relative', display: 'inline-block', padding: '0 10px' }}>
                          <Tex math="a^{-1} \in S" size={30} color={PAPER.accent} />
                          <HandOval
                            width={126}
                            height={46}
                            frame={frame}
                            startF={822}
                            durF={18}
                            color={PAPER.accent}
                            strokeWidth={3.6}
                            style={{ position: 'absolute', left: -2, top: -7 }}
                          />
                        </span>
                      </span>
                      <Tex math="\dfrac{-a}{1 + a} \neq -1" size={28} color={PAPER.ink} />
                    </div>

                    {frame >= 990 && (
                      <div
                        style={{
                          marginTop: 14,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          opacity: easeOutCubic(prog(frame, 995, 14)),
                        }}
                      >
                        <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                          反证：若 <Tex math="\dfrac{-a}{1+a} = -1 \implies -a = -1 - a \implies" size={25} color={PAPER.ink} />{' '}
                          <Tex math="0 = -1" size={28} color={PAPER.accent} />（矛盾！）
                        </span>
                      </div>
                    )}

                    {frame >= 1110 && (
                      <div
                        style={{
                          marginTop: 12,
                          fontFamily: FONT_SERIF,
                          fontSize: 30,
                          fontWeight: 700,
                          color: PAPER.accent,
                          opacity: easeOutCubic(prog(frame, 1115, 14)),
                        }}
                      >
                        故 <Tex math="a^{-1} \in S" size={32} color={PAPER.accent} /> · 5 步齐全，满分落袋 ✓
                      </div>
                    )}
                  </div>
                )}
              </div>
            </ProofStepBlock>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — RECAP: 考场三步清单 (local 0..570f, Warm Paper)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep10SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 220, scale: 1.01, x: 0, y: 0, rx: 1.6, ry: 0.4, rz: 0 },
    { f: 570, scale: 1.01, x: 0, y: 0, rx: 1.4, ry: 0, rz: 0 },
  ];

  const steps = [
    {
      num: '01',
      title: '逐格认级别',
      tex: '0 \\to 4',
      desc: '按「封 → 结 → 幺 → 逆 → 交」从底往上爬，缺哪条就停在上一级。',
      enterF: 63,
    },
    {
      num: '02',
      title: '看乘法辨环域',
      tex: 'F \\setminus \\{0\\}',
      desc: '加法都是阿贝尔群；乘法去掉 0 后也是阿贝尔群才叫域（0 无逆元）。',
      enterF: 215,
    },
    {
      num: '03',
      title: '证群死守 5 步',
      tex: 'a^{-1} \\in S',
      desc: (
        <>
          按封闭、结合、交换、求幺、求逆逐条写全，绝不漏「封闭性」与「逆元{' '}
          <Tex math="\in S" size={26} color={PAPER.accent} />」。
        </>
      ),
      enterF: 360,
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
            top: 185,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={14} durF={20} />
          </div>

          <div style={{ marginTop: 68, display: 'flex', flexDirection: 'column', gap: 48 }}>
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
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.5 }}>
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
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题 (local 0..500f, FREEZE_LOCAL = 440 -> 60f hold)
 * Safe zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep10SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 440;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 320, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒心算',
      body: (
        <>
          自然数加法 <Tex math="\langle \mathbb{N},\, + \rangle" size={34} color={PAPER.ink} />（含{' '}
          <Tex math="0" size={32} color={PAPER.accent} />）最高能升到升级塔的第几级？为什么升不到下一级？
        </>
      ),
      enterF: 90,
    },
    {
      idx: '02',
      tag: '求幺求逆',
      body: (
        <>
          在实数集 <Tex math="\mathbb{R}" size={34} color={PAPER.ink} /> 上定义{' '}
          <Tex math="a * b = a + b - 2" size={34} color={PAPER.accent} />，求{' '}
          <Tex math="\langle \mathbb{R},\, * \rangle" size={34} color={PAPER.ink} /> 的单位元{' '}
          <Tex math="e" size={34} color={PAPER.ink} /> 与任意实数 <Tex math="a" size={34} color={PAPER.ink} /> 的逆元{' '}
          <Tex math="a^{-1}" size={34} color={PAPER.accent} />。
        </>
      ),
      enterF: 170,
    },
    {
      idx: '03',
      tag: '环域辨析',
      body: (
        <>
          整数集 <Tex math="\langle \mathbb{Z},\, +,\, \cdot \rangle" size={34} color={PAPER.ink} /> 是环还是域？如果它不是域，请举一个具体数字说明缺了什么。
        </>
      ),
      enterF: 261,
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
        breathIntensity={f >= 310 ? 0 : 0.7}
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
                      fontSize: 32,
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

          {f >= 340 && (
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 344, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                代数系统与群环域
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
