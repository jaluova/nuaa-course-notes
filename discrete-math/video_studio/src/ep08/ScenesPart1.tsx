import React from 'react';
import { staticFile } from 'remotion';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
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
  HandOval,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  CollisionRadarBar,
  EquationTransformPlate,
  SubstitutionMappingRow,
} from './RecurrencePrimitives';

export interface Ep08SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

export const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 亮出全集母题与三步总纲 (Warm Paper, local 0..510f)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep08SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.2, rz: 0 },
    { f: 180, scale: 1.01, x: 0, y: 0, rx: 1.6, ry: 0.6, rz: 0 },
    { f: 380, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.4, rz: 0 },
    { f: 510, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
  ];

  const heroT = easeOutQuart(prog(frame, 26, 18));
  const heroPop = anticipatePop(frame, 346, 16, {
    alreadyVisible: true,
    dipScale: 0.96,
    overshootScale: 1.04,
    crouchY: 2,
  });

  const roadmap = [
    {
      num: '01',
      title: '求齐次通解',
      desc: (
        <>
          先把右边当成 <Tex math="0" size={26} color={PAPER.ink} />，求特征根，注意重根乘 <Tex math="n" size={26} color={PAPER.accent} />
        </>
      ),
      enterF: 165,
    },
    {
      num: '02',
      title: '设非齐次特解',
      desc: (
        <>
          查右边有没有撞特征根，撞 <Tex math="e" size={26} color={PAPER.accent} /> 重根立刻左乘 <Tex math="n^e" size={26} color={PAPER.accent} />
        </>
      ),
      enterF: 215,
    },
    {
      num: '03',
      title: '合体后再代初值',
      desc: (
        <>
          齐次与特解拼完再求待定常数，最后代 <Tex math="n=2" size={26} color={PAPER.ink} /> 验算
        </>
      ),
      enterF: 273,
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
            top: 132,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
            离散数学 · 重根、撞车升阶与初值
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 700,
              color: PAPER.ink,
              lineHeight: 1.12,
            }}
          >
            常系数线性递推方程
          </div>
          <div style={{ marginTop: 10 }}>
            <HandUnderline width={575} frame={frame} startF={18} durF={22} />
          </div>

          {/* Centerpiece Hero Mother Equation */}
          <div
            style={{
              marginTop: 48,
              opacity: heroT,
              transform: `translateY(${lerp(18, 0, heroT).toFixed(1)}px) scale(${heroPop.scale.toFixed(4)})`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 25,
                  fontWeight: 700,
                  color: frame >= 346 ? PAPER.accent : PAPER.muted,
                }}
              >
                {frame >= 346 ? '全片唯一母题 · 一道打通三步法' : '期末高频母题'}
              </span>
              <Tex math="H(0)=0,\;\; H(1)=1" size={26} color={PAPER.muted} />
            </div>

            <div
              style={{
                position: 'relative',
                padding: '32px 26px',
                borderRadius: 16,
                backgroundColor: frame >= 346 ? 'rgba(217, 68, 41, 0.06)' : PAPER.card,
                border: frame >= 346 ? `2.5px solid ${PAPER.accent}` : `1.5px solid ${PAPER.ruleStrong}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Tex math="H(n) - 4H(n-1) + 4H(n-2) = 2^n" size={44} color={PAPER.ink} />
            </div>
          </div>

          {/* Fixed Three-Step Roadmap */}
          <div style={{ marginTop: 56, display: 'flex', flexDirection: 'column', gap: 30 }}>
            {roadmap.map((st) => {
              const t = easeOutQuart(prog(frame, st.enterF, 16));
              return (
                <div
                  key={st.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 24,
                    paddingBottom: 24,
                    borderBottom: `1px solid ${PAPER.rule}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 42,
                      fontWeight: 700,
                      color: PAPER.accent,
                      lineHeight: 1.05,
                      width: 58,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 38,
                        fontWeight: 700,
                        color: PAPER.ink,
                        lineHeight: 1.2,
                      }}
                    >
                      {st.title}
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        fontFamily: FONT_SANS,
                        fontSize: 26,
                        color: PAPER.muted,
                        lineHeight: 1.45,
                      }}
                    >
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
 * SCENE 02 — HOMOGENEOUS & DOUBLE ROOT PROOF (Obsidian Lab, local 0..1410f)
 * ============================================================================ */
export const Scene02Homog: React.FC<Ep08SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.4, ry: -1.4, rz: 0 },
    { f: 280, scale: 1.01, x: 0, y: 0, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 680, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 900, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1260, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
    { f: 1410, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
  ];

  // Phase 1: Mask RHS -> Char Eq -> Root Branching (0..845)
  const p1Out = easeInOutCubic(prog(frame, 826, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: Proof by Contradiction why double root MUST multiply by n (845..1410)
  const p2In = easeOutQuart(prog(frame, 846, 18));

  const charEqT = easeOutQuart(prog(frame, 355, 18));
  const rootT = easeOutQuart(prog(frame, 488, 16));
  const branchLeftT = easeOutQuart(prog(frame, 574, 16));
  const branchRightT = easeOutQuart(prog(frame, 756, 16));

  const wrongBoxT = easeOutQuart(prog(frame, 888, 16));
  const rightBoxT = easeOutQuart(prog(frame, 1244, 16));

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
        {/* Phase 1: Homogeneous Equation & Double Root Split */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 116,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -22).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
              第一步 · 齐次通解
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: LAB.ink }}>
              先捂住右边当成 <Tex math="0" size={54} color={LAB.accent} />，求特征根
            </div>

            {/* Equation plate with animated 2^n -> 0 shutter */}
            <div style={{ marginTop: 32 }}>
              <EquationTransformPlate surface="lab" frame={frame} maskStartF={92} />
            </div>

            {/* Visual substitution H(n)->x^2, H(n-1)->x, H(n-2)->1 */}
            {frame >= 182 && (
              <div style={{ marginTop: 28 }}>
                <SubstitutionMappingRow frame={frame} startFrames={[187, 245, 300]} />
              </div>
            )}

            {/* Characteristic equation & double root q = 2 */}
            {frame >= 352 && (
              <div
                style={{
                  marginTop: 28,
                  padding: '22px 28px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1.5px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                  opacity: charEqT,
                  transform: `translateY(${lerp(16, 0, charEqT).toFixed(1)}px)`,
                }}
              >
                <Tex math="x^2 - 4x + 4 = 0 \implies (x - 2)^2 = 0" size={40} color={LAB.ink} />

                {frame >= 484 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                      opacity: rootT,
                    }}
                  >
                    <div style={{ position: 'relative', padding: '4px 16px' }}>
                      <Tex math="q_1 = q_2 = 2" size={42} color={LAB.accent} />
                      <HandOval
                        width={266}
                        height={66}
                        frame={frame}
                        startF={496}
                        durF={16}
                        color={LAB.accent}
                        strokeWidth={3.8}
                        style={{ position: 'absolute', left: -12, top: -6 }}
                      />
                    </div>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: LAB.gold }}>
                      （二重特征根）
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Two-way branch: distinct roots vs double root */}
            {frame >= 570 && (
              <div
                style={{
                  marginTop: 28,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    padding: '22px 20px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(243, 239, 231, 0.03)',
                    border: `1.5px solid ${LAB.ruleStrong}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    opacity: branchLeftT,
                    transform: `translateY(${lerp(16, 0, branchLeftT).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.muted }}>
                    两根不等 <Tex math="q_1 \neq q_2" size={25} color={LAB.ink} />
                  </div>
                  <Tex math="c_1 q_1^n + c_2 q_2^n" size={38} color={LAB.ink} />
                </div>

                <div
                  style={{
                    padding: '22px 20px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(229, 75, 48, 0.12)',
                    border: `2px solid ${LAB.accent}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    opacity: branchRightT,
                    transform: `translateY(${lerp(16, 0, branchRightT).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
                    二重根 <Tex math="q_1 = q_2 = q" size={25} color={LAB.gold} />
                  </div>
                  <Tex math="(c_1 + c_2 {\color{#E54B30} n})\, q^n" size={38} color={LAB.ink} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Proof by Contradiction — Why Double Root MUST Multiply by n */}
        {frame >= 842 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 116,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
              现场反证 · 彻底治好忘乘 n
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 700, color: LAB.ink }}>
              重根为什么非乘 <Tex math="n" size={50} color={LAB.accent} /> 不可？
            </div>

            <div
              style={{
                marginTop: 22,
                padding: '14px 22px',
                borderRadius: 12,
                backgroundColor: 'rgba(243, 239, 231, 0.04)',
                border: `1px solid ${LAB.rule}`,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Tex math="H(n) - 4H(n-1) + 4H(n-2) = 0, \quad H(0)=0,\; H(1)=1" size={28} color={LAB.gold} />
            </div>

            {/* Wrong attempt (without n) */}
            {frame >= 886 && (
              <div
                style={{
                  position: 'relative',
                  marginTop: 28,
                  padding: '24px 28px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(229, 75, 48, 0.08)',
                  border: `1.5px solid ${frame >= 1200 ? LAB.accent : LAB.ruleStrong}`,
                  opacity: wrongBoxT,
                  transform: `translateY(${lerp(16, 0, wrongBoxT).toFixed(1)}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.accent }}>
                  假如忘乘 <Tex math="n" size={26} color={LAB.accent} />（错误写法）
                </div>
                <div style={{ marginTop: 14 }}>
                  <Tex math="H(n) = c_1 2^n + c_2 2^n = c \cdot 2^n" size={38} color={LAB.ink} />
                </div>

                <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {frame >= 988 && (
                    <div style={{ opacity: easeOutCubic(prog(frame, 991, 14)) }}>
                      <Tex math="H(0) = 0 \implies c \cdot 2^0 = 0 \implies c = 0" size={32} color={LAB.muted} />
                    </div>
                  )}
                  {frame >= 1094 && (
                    <div style={{ opacity: easeOutCubic(prog(frame, 1098, 14)) }}>
                      <Tex math="H(1) = 1 \implies c \cdot 2^1 = 1 \implies 2c = 1" size={32} color={LAB.ink} />
                    </div>
                  )}
                </div>

                {frame >= 1198 && (
                  <div
                    style={{
                      marginTop: 18,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      opacity: easeOutCubic(prog(frame, 1201, 12)),
                    }}
                  >
                    <HandCross size={42} frame={frame} startF={1201} durF={12} color={LAB.accent} strokeWidth={5} />
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: LAB.accent }}>
                      又 <Tex math="c=0" size={30} color={LAB.accent} /> 又 <Tex math="2c=1" size={30} color={LAB.accent} />，当场矛盾！
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Correct attempt (with n) */}
            {frame >= 1242 && (
              <div
                style={{
                  marginTop: 28,
                  padding: '26px 28px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(215, 179, 108, 0.10)',
                  border: `2px solid ${LAB.gold}`,
                  opacity: rightBoxT,
                  transform: `translateY(${lerp(18, 0, rightBoxT).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                    补上 <Tex math="n" size={26} color={LAB.accent} />（两个自由度独立）
                  </span>
                  <HandCheck size={38} frame={frame} startF={1342} durF={12} color={LAB.accent} />
                </div>
                <div style={{ marginTop: 14 }}>
                  <Tex math="H(n) = (c_1 + c_2 {\color{#E54B30} n})\, 2^n" size={40} color={LAB.ink} />
                </div>
                {frame >= 1272 && (
                  <div
                    style={{
                      marginTop: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      opacity: easeOutCubic(prog(frame, 1275, 14)),
                    }}
                  >
                    <Tex
                      math="H(0)=c_1=0, \quad H(1)=2c_2=1 \implies c_2 = \frac{1}{2}"
                      size={30}
                      color={LAB.muted}
                    />
                    <Tex math="H(n) = \frac{1}{2} n \cdot 2^n = n \cdot 2^{n-1}" size={42} color={LAB.gold} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — NON-HOMOGENEOUS COLLISION RULE + HANOI WARMUP (Warm Paper, 0..1540f)
 * ============================================================================ */
export const Scene03NonhomogHanoi: React.FC<Ep08SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.2, rz: 0 },
    { f: 340, scale: 1.01, x: 0, y: 0, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 660, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1150, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0.4, rz: 0 },
    { f: 1540, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
  ];

  // Phase 1: Two-type collision cheat table (0..638)
  const p1Out = easeInOutCubic(prog(frame, 620, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: Hanoi warmup T(n) - 2T(n-1) = 1, T(1) = 1 (638..1540)
  const p2In = easeOutQuart(prog(frame, 642, 18));

  const row1T = easeOutQuart(prog(frame, 154, 16));
  const row2T = easeOutQuart(prog(frame, 311, 16));
  const noCrashT = easeOutCubic(prog(frame, 490, 14));
  const crashT = easeOutCubic(prog(frame, 531, 14));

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
        {/* Phase 1: 2-Type Non-Homogeneous Particular Solution Table */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 122,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -22).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
              第二步 · 非齐次特解设法
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
              只背两类右边：查撞没撞根
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={540} frame={frame} startF={24} durF={20} />
            </div>

            {/* Row 1: Polynomial / Constant */}
            {frame >= 150 && (
              <div
                style={{
                  marginTop: 42,
                  padding: '24px 26px',
                  borderRadius: 16,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  opacity: row1T,
                  transform: `translateY(${lerp(18, 0, row1T).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                    ① 常数 / 多项式型 <Tex math="P_k(n)" size={34} color={PAPER.accent} />
                  </span>
                  {frame >= 250 && (
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 25,
                        fontWeight: 700,
                        color: PAPER.accent,
                        opacity: easeOutCubic(prog(frame, 254, 12)),
                      }}
                    >
                      查 <Tex math="1" size={26} color={PAPER.accent} /> 是不是特征根
                    </span>
                  )}
                </div>

                {frame >= 488 && (
                  <div
                    style={{
                      marginTop: 20,
                      paddingTop: 18,
                      borderTop: `1px solid ${PAPER.rule}`,
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 18,
                    }}
                  >
                    <div style={{ opacity: noCrashT }}>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, marginBottom: 6 }}>
                        没撞车 → 照常设
                      </div>
                      <Tex math="Q_k(n)" size={36} color={PAPER.ink} />
                    </div>
                    <div style={{ opacity: crashT }}>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: PAPER.accent, marginBottom: 6 }}>
                        撞 <Tex math="e" size={22} color={PAPER.accent} /> 重根 → 左乘 <Tex math="n^e" size={22} color={PAPER.accent} />
                      </div>
                      <Tex math="{\color{#D94429} n^e}\, Q_k(n)" size={36} color={PAPER.ink} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Row 2: Exponential */}
            {frame >= 308 && (
              <div
                style={{
                  marginTop: 26,
                  padding: '24px 26px',
                  borderRadius: 16,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  opacity: row2T,
                  transform: `translateY(${lerp(18, 0, row2T).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                    ② 指数型 <Tex math="c \cdot \beta^n" size={34} color={PAPER.accent} />
                  </span>
                  {frame >= 402 && (
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 25,
                        fontWeight: 700,
                        color: PAPER.accent,
                        opacity: easeOutCubic(prog(frame, 405, 12)),
                      }}
                    >
                      查 <Tex math="\beta" size={26} color={PAPER.accent} /> 是不是特征根
                    </span>
                  )}
                </div>

                {frame >= 488 && (
                  <div
                    style={{
                      marginTop: 20,
                      paddingTop: 18,
                      borderTop: `1px solid ${PAPER.rule}`,
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 18,
                    }}
                  >
                    <div style={{ opacity: noCrashT }}>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, marginBottom: 6 }}>
                        没撞车 → 照常设
                      </div>
                      <Tex math="A \cdot \beta^n" size={36} color={PAPER.ink} />
                    </div>
                    <div style={{ opacity: crashT }}>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: PAPER.accent, marginBottom: 6 }}>
                        撞 <Tex math="e" size={22} color={PAPER.accent} /> 重根 → 左乘 <Tex math="n^e" size={22} color={PAPER.accent} />
                      </div>
                      <Tex math="A {\color{#D94429} n^e}\, \beta^n" size={36} color={PAPER.ink} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Golden rule strip */}
            {frame >= 530 && (
              <div
                style={{
                  marginTop: 36,
                  padding: '22px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  borderLeft: `5px solid ${PAPER.accent}`,
                  opacity: crashT,
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
                  一句话记住：没撞照常设，
                  <span style={{ position: 'relative', display: 'inline-block', marginLeft: 4 }}>
                    <HighlightSweep
                      frame={frame}
                      startF={546}
                      durF={18}
                      style={{ left: -4, right: -4, bottom: 2, height: 18, zIndex: 0 }}
                    />
                    <span style={{ position: 'relative', zIndex: 1, color: PAPER.accent }}>
                      撞 <Tex math="e" size={32} color={PAPER.accent} /> 重根立刻左乘 <Tex math="n^e" size={32} color={PAPER.accent} />
                    </span>
                  </span>
                  ！
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Hanoi Warmup — No Collision + Anti-Trap Warning */}
        {frame >= 638 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 112,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: PAPER.ink }}>
                热身例 · 汉诺塔
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                不撞车示范
              </span>
            </div>

            {/* Given Hanoi Recurrence */}
            <div
              style={{
                marginTop: 18,
                padding: '20px 26px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                border: `1.5px solid ${PAPER.ruleStrong}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Tex math="T(n) - 2T(n-1) = 1" size={38} color={PAPER.ink} />
              <Tex math="T(1) = 1" size={34} color={PAPER.accent} />
            </div>

            {/* Step 1: Homogeneous + Collision check */}
            {frame >= 808 && (
              <div
                style={{
                  marginTop: 22,
                  opacity: easeOutQuart(prog(frame, 811, 16)),
                }}
              >
                <CollisionRadarBar
                  surface="paper"
                  frame={frame}
                  rootTitle="齐次特征根"
                  rootTex="q = 2"
                  rhsTitle="常数项对应底数"
                  rhsTex="\beta = 1"
                  collided={false}
                  verdictTitle="没撞车！"
                  verdictTex="\overline{T}(n) = c \cdot 2^n"
                  leftF={812}
                  rightF={855}
                  verdictF={912}
                />
              </div>
            )}

            {/* Step 2: Particular solution T*(n) = P */}
            {frame >= 1004 && (
              <div
                style={{
                  marginTop: 22,
                  padding: '20px 26px',
                  borderRadius: 14,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 1007, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                  ② 设特解（常数型直接设常数）
                </div>
                <div style={{ marginTop: 12 }}>
                  <Tex math="T^*(n) = P \implies P - 2P = 1 \implies P = -1" size={34} color={PAPER.ink} />
                </div>
              </div>
            )}

            {/* Step 3: Anti-trap warning + Combine + Initial Value */}
            {frame >= 1142 && (
              <div
                style={{
                  marginTop: 22,
                  padding: '22px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  border: `2px solid ${PAPER.accent}`,
                  opacity: easeOutQuart(prog(frame, 1145, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 29, fontWeight: 700, color: PAPER.accent }}>
                  ⚠ 考场防坑：绝不能在第一步就代初值！
                </div>

                {frame >= 1222 && (
                  <div style={{ marginTop: 14, opacity: easeOutCubic(prog(frame, 1225, 14)) }}>
                    <Tex math="T(n) = c \cdot 2^n - 1" size={36} color={PAPER.ink} />
                  </div>
                )}

                {frame >= 1310 && (
                  <div style={{ marginTop: 12, opacity: easeOutCubic(prog(frame, 1312, 14)) }}>
                    <Tex math="T(1) = 2c - 1 = 1 \implies c = 1" size={34} color={PAPER.muted} />
                  </div>
                )}

                {frame >= 1424 && (
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 12,
                      borderTop: `1px solid ${PAPER.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 1427, 14)),
                    }}
                  >
                    <Tex math="T(n) = 2^n - 1" size={46} color={PAPER.accent} />
                    <HandCheck size={40} frame={frame} startF={1452} durF={12} color={PAPER.accent} />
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
