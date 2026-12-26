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
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { StepBox } from './CombRecPrimitives';
import { Ep20SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — NONLINEAR RECURRENCE SUBSTITUTION (local 0..1410f, Obsidian Lab)
 *   Mother problem: b_n^2 - 4b_{n-1}^2 + 3b_{n-2}^2 = 0, b_n>0, b_0=sqrt(2), b_1=2
 *   c_n = b_n^2 -> c_n = 1 + 3^n -> b_n = sqrt(1 + 3^n)
 * ============================================================================ */
export const Scene04NonlinearSub: React.FC<Ep20SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 412, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1034, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 1410, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const probT = easeOutQuart(prog(frame, 108, 18));
  const checkBarT = easeOutQuart(prog(frame, 1305, 16));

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
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
            题型 03 · 非线性递推换元法
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
            一招换元：<span style={{ color: LAB.gold }}>非线性秒变线性</span>
          </div>

          {/* Persistent Mother Problem Card */}
          <div
            style={{
              marginTop: 20,
              padding: '20px 26px',
              borderRadius: 12,
              border: `1.4px solid ${LAB.ruleStrong}`,
              backgroundColor: 'rgba(243, 239, 231, 0.04)',
              opacity: probT,
              transform: `translateY(${lerp(12, 0, probT).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted, fontWeight: 600 }}>
                母题 · 平方型非线性递推
              </span>
              <Tex math="b_n > 0,\;\; b_0 = \sqrt{2},\;\; b_1 = 2" size={25} color={LAB.gold} />
            </div>
            <div style={{ marginTop: 14 }}>
              <Tex math="b_n^2 - 4b_{n-1}^2 + 3b_{n-2}^2 = 0" size={38} color={LAB.ink} />
            </div>
          </div>

          {/* 3-step derivation stack */}
          <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Step 1: Substitution */}
            <StepBox
              surface="lab"
              frame={frame}
              enterF={412}
              stepLabel="第 1 步 · 换元线性化"
              note="整体换元 + 初值同步平方"
              math="\text{令 } c_n = b_n^2 \;\implies\; c_n - 4c_{n-1} + 3c_{n-2} = 0"
              mathSize={30}
              subMath={frame >= 555 ? 'c_0 = b_0^2 = 2,\\qquad c_1 = b_1^2 = 4' : undefined}
              subMathSize={28}
            />

            {/* Step 2: Characteristic Equation */}
            <StepBox
              surface="lab"
              frame={frame}
              enterF={716}
              stepLabel="第 2 步 · 特征方程秒解"
              note="线性常系数齐次"
              math="r^2 - 4r + 3 = 0 \;\implies\; r_1 = 1,\; r_2 = 3"
              mathSize={30}
              subMath={
                frame >= 912
                  ? 'c_n = A + B\\cdot 3^n \\;\\xrightarrow{c_0=2,\\,c_1=4}\\; A=1,\\, B=1 \\;\\implies\\; c_n = 1 + 3^n'
                  : undefined
              }
              subMathSize={24}
            />

            {/* Step 3: Back-Substitution (Critical anti-forget step) */}
            <StepBox
              surface="lab"
              frame={frame}
              enterF={1034}
              stepLabel="第 3 步 · 开根还原（考场最防忘！）"
              note="已知 b_n > 0 取正根"
              math={frame >= 1175 ? 'b_n = \\sqrt{c_n} = \\sqrt{1 + 3^n}' : 'b_n = \\sqrt{c_n}'}
              mathSize={42}
              accent
              checkF={frame >= 1225 ? 1225 : undefined}
            />
          </div>

          {/* Verification strip */}
          {frame >= 1300 && (
            <div
              style={{
                marginTop: 20,
                padding: '16px 24px',
                borderRadius: 10,
                borderLeft: `5px solid ${LAB.gold}`,
                backgroundColor: 'rgba(215, 179, 108, 0.10)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: checkBarT,
                transform: `translateY(${lerp(10, 0, checkBarT).toFixed(1)}px)`,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: LAB.gold }}>
                前三项验算
              </span>
              <Tex
                math="b_0 = \sqrt{2},\quad b_1 = 2,\quad b_2 = \sqrt{10} \;\;\checkmark"
                size={28}
                color={LAB.ink}
              />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — EXAM CHEAT SHEET (local 0..810f, Warm Paper)
 * ============================================================================ */
export const Scene05CheatSheet: React.FC<Ep20SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 810, scale: 1.02, x: 0, y: -4, rx: 1.6, ry: 0, rz: 0 },
  ];

  const card1T = easeOutQuart(prog(frame, 66, 18));
  const card2T = easeOutQuart(prog(frame, 441, 18));
  const card3T = easeOutQuart(prog(frame, 593, 18));

  const subRows = [
    {
      label: '遇平方型',
      fromTex: 'b_n^2',
      toTex: 'c_n = b_n^2',
      enterF: 140,
    },
    {
      label: '遇乘积型',
      fromTex: 'b_n = b_{n-1} b_{n-2}',
      toTex: 'c_n = \\ln b_n',
      enterF: 224,
    },
    {
      label: '遇倒数分式',
      fromTex: '1 / b_n',
      toTex: 'c_n = 1 / b_n',
      enterF: 345,
    },
  ];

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
            top: 102,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
            考场直接照抄 · 汇总速查
          </div>
          <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: PAPER.ink }}>
            3 招换元与建模速查卡
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={520} frame={frame} startF={18} durF={18} />
          </div>

          {/* Card 1: Nonlinear substitution trio */}
          <div
            style={{
              marginTop: 34,
              padding: '22px 26px',
              borderRadius: 12,
              backgroundColor: PAPER.card,
              border: `1.6px solid ${PAPER.accent}`,
              opacity: card1T,
              transform: `translateY(${lerp(16, 0, card1T).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
                <span style={{ fontFamily: FONT_MONO, color: PAPER.accent, marginRight: 12 }}>01</span>
                非线性换元三件套
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: PAPER.accent, fontWeight: 700 }}>
                解完记得还原 bₙ！
              </span>
            </div>

            <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {subRows.map((row, idx) => {
                const rt = easeOutCubic(prog(frame, row.enterF, 14));
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '12px 18px',
                      borderRadius: 8,
                      backgroundColor: 'rgba(23, 23, 23, 0.03)',
                      border: `1px solid ${PAPER.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: rt,
                      transform: `translateX(${lerp(-10, 0, rt).toFixed(1)}px)`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: PAPER.muted }}>
                        {row.label}
                      </span>
                      <Tex math={row.fromTex} size={27} color={PAPER.ink} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Tex math="\Longrightarrow" size={24} color={PAPER.soft} />
                      <Tex math={row.toTex} size={30} color={PAPER.accent} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card 2: Stars & Bars bounds */}
          {frame >= 435 && (
            <div
              style={{
                marginTop: 24,
                padding: '22px 26px',
                borderRadius: 12,
                backgroundColor: PAPER.card,
                border: `1.2px solid ${PAPER.ruleStrong}`,
                opacity: card2T,
                transform: `translateY(${lerp(16, 0, card2T).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
                <span style={{ fontFamily: FONT_MONO, color: PAPER.accent, marginRight: 12 }}>02</span>
                隔板法上下界口诀
              </div>
              <div
                style={{
                  marginTop: 14,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 16,
                }}
              >
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(217, 68, 41, 0.06)',
                    borderLeft: `4px solid ${PAPER.accent}`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
                    有下界 → 先预支
                  </div>
                  <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 21, color: PAPER.muted }}>
                    先扣下界再变非负解
                  </div>
                </div>
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(217, 68, 41, 0.06)',
                    borderLeft: `4px solid ${PAPER.accent}`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
                    有上界 → 扣违约反面
                  </div>
                  <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 21, color: PAPER.muted }}>
                    总解减去违约再预支
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Card 3: Modeling mantra */}
          {frame >= 588 && (
            <div
              style={{
                marginTop: 24,
                padding: '22px 26px',
                borderRadius: 12,
                backgroundColor: 'rgba(217, 68, 41, 0.075)',
                borderLeft: `6px solid ${PAPER.accent}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: card3T,
                transform: `translateY(${lerp(16, 0, card3T).toFixed(1)}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
                  <span style={{ fontFamily: FONT_MONO, color: PAPER.accent, marginRight: 12 }}>03</span>
                  应用建模：盯紧最后一步
                </div>
                <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                  按末尾情况分类相加列递推，初值 <Tex math="a_1, a_2" size={26} color={PAPER.accent} /> 务必数准！
                </div>
              </div>
              <HandCheck size={40} frame={frame} startF={725} durF={12} color={PAPER.accent} />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — QUIZ HOLD: 结尾阶梯 3 题 (local 0..780f, FREEZE_LOCAL = 716 -> 64f hold)
 *   Safe zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep20SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 716;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 520, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身 · 隔板法',
      body: (
        <>
          求不定方程 <Tex math="x_1 + x_2 + x_3 = 6" size={32} color={PAPER.accent} />{' '}
          的正整数解个数（<Tex math="x_1, x_2, x_3 \ge 1" size={29} color={PAPER.ink} />）。
        </>
      ),
      enterF: 60,
    },
    {
      idx: '02',
      tag: '铺砖递推建模',
      body: (
        <>
          若 <Tex math="1\times 1" size={30} color={PAPER.ink} /> 砖有{' '}
          <Tex math="3" size={30} color={PAPER.accent} /> 种颜色、
          <Tex math="1\times 2" size={30} color={PAPER.ink} /> 砖有{' '}
          <Tex math="1" size={30} color={PAPER.accent} /> 种颜色，直接写出铺满{' '}
          <Tex math="1\times n" size={30} color={PAPER.ink} /> 走廊的递推方程及初值{' '}
          <Tex math="a_1, a_2" size={30} color={PAPER.ink} />。
        </>
      ),
      enterF: 220,
    },
    {
      idx: '03',
      tag: '换元秒解',
      body: (
        <>
          已知 <Tex math="b_n^2 = 4b_{n-1}^2" size={33} color={PAPER.accent} />（
          <Tex math="b_n > 0,\; n \ge 1" size={29} color={PAPER.ink} />），初值{' '}
          <Tex math="b_0 = 3" size={30} color={PAPER.ink} />，求通项{' '}
          <Tex math="b_n" size={32} color={PAPER.ink} />。
        </>
      ),
      enterF: 425,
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
        breathIntensity={f >= 600 ? 0 : 0.7}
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
            <HandUnderline width={470} frame={f} startF={18} durF={20} />
          </div>

          <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 34 }}>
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

          {f >= 612 && (
            <div
              style={{
                marginTop: 38,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 616, 18)),
              }}
            >
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <HighlightSweep
                  frame={f}
                  startF={628}
                  durF={18}
                  style={{ left: -4, right: -4, top: 4, bottom: 2 }}
                />
                <div
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    fontFamily: FONT_SANS,
                    fontSize: 28,
                    fontWeight: 700,
                    color: PAPER.accent,
                  }}
                >
                  完整步骤与答案见评论区 ↓
                </div>
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: PAPER.soft }}>
                隔板法 · 铺砖 · 换元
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
