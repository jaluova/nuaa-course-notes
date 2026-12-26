import React from 'react';
import { staticFile } from 'remotion';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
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
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { Ep03SceneProps } from './ScenesPart1';
import { NegationFlipGate, ScopeCageDiagram } from './FirstOrderPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — NEGATION FLIP & RENAME TRAP (Obsidian Lab, 0..1220f)
 * ============================================================================ */
export const Scene04NegRename: React.FC<Ep03SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.1, rz: 0 },
    { f: 495, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1220, scale: 1.01, x: 0, y: -4, rx: 1.6, ry: 0, rz: 0 },
  ];

  // Phase 0: Section Slate (0..134)
  const p0Out = 1 - easeOutCubic(prog(frame, 122, 14));
  const p0Op = easeOutQuart(prog(frame, 6, 16)) * p0Out;

  // Phase 1: Negation Flip-Switch Gate (134..490)
  const p1In = easeOutQuart(prog(frame, 134, 16));
  const p1Out = 1 - easeOutCubic(prog(frame, 478, 14));
  const p1Op = p1In * p1Out;

  // Phase 2: Scope Cage / Variable Capture & Rename (490..1220)
  const p2In = easeOutQuart(prog(frame, 490, 18));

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
        {/* PHASE 0: Section Slate */}
        {p0Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: `0 ${CANVAS.marginX}px`,
              opacity: p0Op,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.gold, letterSpacing: '0.08em' }}>
              前束范式 · 必懂双机关
            </div>
            <div style={{ marginTop: 22, fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 700, color: LAB.ink }}>
              先吃透这两个机关
            </div>
            <div style={{ marginTop: 34, display: 'flex', alignItems: 'center', gap: 34 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 600, color: LAB.accent }}>
                01 否定翻转
              </span>
              <span style={{ color: LAB.soft, fontSize: 28 }}>·</span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 600, color: LAB.gold }}>
                02 换名防抓包
              </span>
            </div>
          </div>
        )}

        {/* PHASE 1: Negation Crossing Quantifiers Flip-Switch */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 162,
              opacity: p1Op,
              transform: `translateY(${lerp(18, 0, p1In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.accent }}>
              机关 01 · 翻转开关
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 700, color: LAB.ink }}>
              否定号 <Tex math="\neg" size={50} color={LAB.accent} /> 穿量词，立刻翻转
            </div>

            <div style={{ marginTop: 58 }}>
              <NegationFlipGate
                frame={frame}
                track1EnterF={150}
                track1FlipF={284}
                track2EnterF={200}
                track2FlipF={392}
              />
            </div>
          </div>
        )}

        {/* PHASE 2: Variable Capture Trap & Safe Rename */}
        {frame >= 488 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 142,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
              机关 02 · 换名防抓包
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 700, color: LAB.ink }}>
              为什么必须先换名？
            </div>

            <div style={{ marginTop: 42 }}>
              <ScopeCageDiagram
                frame={frame}
                origEnterF={572}
                boundTagF={664}
                freeTagF={748}
                wrongEnterF={814}
                wrongCrossF={946}
                renameEnterF={992}
                pullEnterF={1090}
                checkF={1138}
              />
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — PRENEX NORMAL FORM: 标准三步法一题打通 (Warm Paper, 0..1570f)
 * ============================================================================ */
export const Scene05Prenex: React.FC<Ep03SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 340, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 1080, scale: 1.01, x: 0, y: -6, rx: 1.6, ry: -0.3, rz: 0 },
    { f: 1570, scale: 1.01, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  // Phase 0: Definition Blueprint (0..330)
  const p0Out = 1 - easeOutCubic(prog(frame, 318, 14));
  const p0Op = easeOutQuart(prog(frame, 6, 16)) * p0Out;

  // Phase 1: Live 3-Step Derivation of Ex 2 (330..1570)
  const p1In = easeOutQuart(prog(frame, 330, 18));

  const clashActive = frame >= 605 && frame < 765;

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
        {/* PHASE 0: What is Prenex Normal Form? */}
        {p0Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 230,
              opacity: p0Op,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.06em' }}>
              动作 02 · 核心计算
            </div>
            <div style={{ marginTop: 14, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: PAPER.ink }}>
              前束范式三步法
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={420} frame={frame} startF={22} durF={18} />
            </div>

            {/* Plain-language blueprint */}
            {frame >= 120 && (
              <div
                style={{
                  marginTop: 76,
                  opacity: easeOutQuart(prog(frame, 122, 18)),
                  transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 122, 18))).toFixed(1)}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.muted, marginBottom: 28 }}>
                  一句话看懂「前束范式」长什么样：
                </div>

                <div style={{ display: 'flex', alignItems: 'stretch', gap: 18 }}>
                  {/* Prefix block */}
                  <div
                    style={{
                      flex: 1.15,
                      borderRadius: 12,
                      border: `2px solid ${PAPER.accent}`,
                      backgroundColor: 'rgba(217, 68, 41, 0.07)',
                      padding: '28px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <Tex math="Q_1 x_1\; Q_2 x_2 \cdots Q_k x_k" size={38} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                      所有量词排最前
                    </span>
                  </div>

                  {/* Matrix block */}
                  <div
                    style={{
                      flex: 0.85,
                      borderRadius: 12,
                      border: `1.5px solid ${PAPER.ruleStrong}`,
                      backgroundColor: 'rgba(23, 23, 23, 0.03)',
                      padding: '28px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 14,
                      opacity: easeOutCubic(prog(frame, 250, 16)),
                    }}
                  >
                    <Tex math="B" size={44} color={PAPER.ink} />
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                      后面不留量词
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PHASE 1: Live 3-Step Derivation — Ex 2 */}
        {frame >= 328 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 122,
              opacity: p1In,
              transform: `translateY(${lerp(18, 0, p1In).toFixed(1)}px)`,
            }}
          >
            {/* Problem Statement */}
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                例 2 · 期末经典重名题
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                求前束范式
              </span>
            </div>

            <div
              style={{
                marginTop: 18,
                paddingBottom: 24,
                borderBottom: `1.5px solid ${PAPER.ruleStrong}`,
              }}
            >
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <Tex
                  math={
                    clashActive
                      ? '\\forall {\\color{#D94429} x}\\,F({\\color{#D94429} x}) \\;\\to\\; \\exists y\\,\\bigl(G({\\color{#D94429} x}, y) \\land \\neg H(y)\\bigr)'
                      : '\\forall x\\,F(x) \\;\\to\\; \\exists y\\,\\bigl(G(x, y) \\land \\neg H(y)\\bigr)'
                  }
                  size={40}
                  color={PAPER.ink}
                />
              </div>

              {frame >= 605 && (
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 600,
                    color: PAPER.accent,
                    opacity: easeOutCubic(prog(frame, 608, 14)),
                  }}
                >
                  抓包：左边约束 <Tex math="x" size={26} color={PAPER.accent} /> 与右边自由{' '}
                  <Tex math="x" size={26} color={PAPER.accent} /> 撞名！
                </div>
              )}
            </div>

            {/* STEP 1: Rename */}
            {frame >= 564 && (
              <div
                style={{
                  marginTop: 28,
                  paddingBottom: 24,
                  borderBottom: `1px solid ${PAPER.rule}`,
                  opacity: easeOutQuart(prog(frame, 566, 16)),
                  transform: `translateY(${lerp(14, 0, easeOutQuart(prog(frame, 566, 16))).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                    ① 换名消重名
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                    左约束 <Tex math="x \mapsto u" size={26} color={PAPER.accent} />
                  </span>
                </div>

                {frame >= 712 && (
                  <div style={{ opacity: easeOutCubic(prog(frame, 714, 14)) }}>
                    <Tex
                      math="\forall {\color{#D94429} u}\,F({\color{#D94429} u}) \;\to\; \exists y\,\bigl(G(x, y) \land \neg H(y)\bigr)"
                      size={38}
                      color={PAPER.ink}
                    />
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Eliminate → and Flip ¬ */}
            {frame >= 774 && (
              <div
                style={{
                  marginTop: 28,
                  paddingBottom: 24,
                  borderBottom: `1px solid ${PAPER.rule}`,
                  opacity: easeOutQuart(prog(frame, 776, 16)),
                  transform: `translateY(${lerp(14, 0, easeOutQuart(prog(frame, 776, 16))).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                    ② 消蕴含 + 否定穿量词翻转
                  </span>
                  <Tex math="A \to B \iff \neg A \lor B" size={24} color={PAPER.muted} />
                </div>

                {frame >= 836 && (
                  <div style={{ opacity: easeOutCubic(prog(frame, 838, 14)), marginBottom: 14 }}>
                    <Tex
                      math="{\color{#D94429}\neg\,\forall u}\,F(u) \;\lor\; \exists y\,\bigl(G(x, y) \land \neg H(y)\bigr)"
                      size={37}
                      color={PAPER.muted}
                    />
                  </div>
                )}

                {frame >= 986 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      opacity: easeOutQuart(prog(frame, 988, 16)),
                      transform: `translateY(${lerp(10, 0, easeOutQuart(prog(frame, 988, 16))).toFixed(1)}px)`,
                    }}
                  >
                    <Tex math="\Longleftrightarrow" size={26} color={PAPER.accent} />
                    <Tex
                      math="{\color{#D94429}\exists u\,\neg} F(u) \;\lor\; \exists y\,\bigl(G(x, y) \land \neg H(y)\bigr)"
                      size={38}
                      color={PAPER.ink}
                    />
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: Pull All Quantifiers to Front */}
            {frame >= 1080 && (
              <div
                style={{
                  marginTop: 28,
                  opacity: easeOutQuart(prog(frame, 1082, 16)),
                  transform: `translateY(${lerp(14, 0, easeOutQuart(prog(frame, 1082, 16))).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                    ③ 量词全提最前
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                    后面不留量词
                  </span>
                </div>

                {frame >= 1178 && (
                  <div
                    style={{
                      position: 'relative',
                      padding: '18px 22px',
                      borderRadius: 12,
                      border: `2px solid ${PAPER.accent}`,
                      backgroundColor: 'rgba(217, 68, 41, 0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 1180, 16)),
                    }}
                  >
                    <HighlightSweep
                      frame={frame}
                      startF={1200}
                      durF={18}
                      style={{ left: 18, top: 20, width: 104, height: 40 }}
                    />
                    <Tex
                      math="{\color{#D94429}\exists u\,\exists y}\,\bigl(\neg F(u) \lor (G(x, y) \land \neg H(y))\bigr)"
                      size={36}
                      color={PAPER.ink}
                    />
                    <HandCheck size={40} frame={frame} startF={1258} durF={12} color={PAPER.accent} />
                  </div>
                )}

                {frame >= 1364 && (
                  <div
                    style={{
                      marginTop: 18,
                      fontFamily: FONT_SANS,
                      fontSize: 25,
                      color: PAPER.muted,
                      opacity: easeOutCubic(prog(frame, 1366, 16)),
                    }}
                  >
                    注：<Tex math="u,\, y" size={26} color={PAPER.ink} /> 互不干扰，写成{' '}
                    <Tex math="\exists y\,\exists u\,(\cdots)" size={28} color={PAPER.accent} /> 也对（答案不唯一）
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — RECAP: 考场三步照抄清单 (Warm Paper, 0..630f)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep03SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.4, ry: -1.2, rz: 0 },
    { f: 300, scale: 1.01, x: 0, y: -4, rx: 1.7, ry: 0.5, rz: 0 },
    { f: 630, scale: 1.01, x: 0, y: -4, rx: 1.7, ry: 0, rz: 0 },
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
      title: '符号化防反',
      tex: '\\forall \\to,\\ \\exists \\land',
      desc: (
        <>
          全称配 <Tex math="\to" size={28} color={PAPER.accent} />、存在配{' '}
          <Tex math="\land" size={28} color={PAPER.accent} />，多量词顺序绝不乱换
        </>
      ),
      enterF: 56,
    },
    {
      num: '02',
      title: '先查重名',
      tex: 'x \\mapsto u',
      desc: (
        <>
          前束范式第 1 步：查有没有重名变元，有就立刻换名防抓包
        </>
      ),
      enterF: 234,
    },
    {
      num: '03',
      title: '消箭翻转提前',
      tex: '\\neg\\forall \\leftrightarrow \\exists\\neg',
      desc: (
        <>
          消 <Tex math="\to" size={28} color={PAPER.accent} />、把{' '}
          <Tex math="\neg" size={28} color={PAPER.accent} /> 推过量词顺手翻转、最后把量词全提最前
        </>
      ),
      enterF: 410,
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
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: PAPER.ink }}>
                          {st.title}
                        </span>
                        <HandCheck size={34} frame={frame} startF={st.enterF + 12} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.tex} size={28} color={PAPER.accent} />
                    </div>
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.54 }}>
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
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题 (Safe Area left:76, right:110, top:138..1120)
 * local 0..620f, FREEZE_LOCAL = 562 (last sub ends 554 + 5f fade = 559 < 562 -> 58 frozen frames)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep03SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 562;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 390, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒心算',
      body: (
        <>
          把 <Tex math="\neg\,\forall x\,\exists y\,P(x, y)" size={32} color={PAPER.accent} /> 的否定号一路推进最内层，写出等值公式。
        </>
      ),
      enterF: 78,
    },
    {
      idx: '02',
      tag: '期末符号化',
      body: (
        <>
          全总个体域中，设 <Tex math="S(x)" size={30} color={PAPER.ink} /> 表示大学生、
          <Tex math="C(x)" size={30} color={PAPER.ink} /> 表示学过 C++、
          <Tex math="P(x)" size={30} color={PAPER.ink} /> 表示学过 Python，符号化「有些大学生既学过 C++ 又学过 Python」。
        </>
      ),
      enterF: 168,
    },
    {
      idx: '03',
      tag: '前束范式计算',
      body: (
        <>
          求 <Tex math="\forall x\,P(x) \to \forall x\,Q(x)" size={32} color={PAPER.accent} /> 的一个前束范式（提示：前后都用了{' '}
          <Tex math="x" size={30} color={PAPER.ink} />，第 1 步先做什么？）。
        </>
      ),
      enterF: 268,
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
        breathIntensity={f >= 380 ? 0 : 0.7}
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

          <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 32 }}>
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

          {f >= 448 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 450, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                一阶逻辑 · 前束范式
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
