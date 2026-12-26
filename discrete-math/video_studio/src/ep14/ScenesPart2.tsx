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
  HandOval,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { Ep14SceneProps } from './ScenesPart1';
import {
  BallsBoxesRow,
  EmptyBoxTriplet,
  PairComboGrid4,
  ZoneMatrix3x3,
} from './EquivCountPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — ANTISYMMETRIC & BOTH: 全章最易背错的反对称关系
 * local 0..1350f, Obsidian Lab
 * ============================================================================ */
export const Scene04Antisym: React.FC<Ep14SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 0, y: 18, rx: 3.0, ry: -1.4, rz: 0 },
    { f: 220, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 520, scale: 1.04, x: 0, y: -6, rx: 2.4, ry: -0.6, rz: 0 },
    { f: 840, scale: 1.03, x: 0, y: -8, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 1030, scale: 1.02, x: 0, y: -4, rx: 2.0, ry: -0.4, rz: 0 },
    { f: 1308, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0, rz: 0 },
    { f: 1350, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const isBothPhase = frame >= 1014;
  const phaseAntisymOut = easeInOutCubic(prog(frame, 1002, 16));
  const phaseBothIn = easeOutQuart(prog(frame, 1016, 16));

  const formulaPop = anticipatePop(frame, 828, 16, {
    alreadyVisible: false,
    dipScale: 0.94,
    overshootScale: 1.06,
    crouchY: 4,
  });

  const bothPop = anticipatePop(frame, 1210, 16, {
    alreadyVisible: false,
    dipScale: 0.94,
    overshootScale: 1.06,
    crouchY: 4,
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
          {/* Header */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: LAB.accent, letterSpacing: '0.06em' }}>
            {isBothPhase ? '顺手秒杀 · 双重属性' : '全章最易背错公式 · 拆透本质'}
          </div>
          <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: LAB.ink }}>
            {isBothPhase ? '既对称又反对称关系' : '反对称关系为什么乘 3 ？'}
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={520} frame={frame} startF={20} durF={20} color={LAB.accent} />
          </div>

          {/* Top Split: Compact 3x3 Zone Matrix + Live Zone Readout */}
          <div
            style={{
              marginTop: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 28,
            }}
          >
            <ZoneMatrix3x3
              surface="lab"
              frame={frame}
              mode={isBothPhase ? 'both' : 'antisym'}
              enterStartF={60}
              modeChangeF={isBothPhase ? 1014 : 140}
              cellSize={78}
            />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
              {!isBothPhase ? (
                <>
                  {frame >= 138 && (
                    <div
                      style={{
                        padding: '16px 20px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(229, 75, 48, 0.12)',
                        border: `1.5px solid ${LAB.accent}`,
                        opacity: easeOutQuart(prog(frame, 140, 16)),
                      }}
                    >
                      <div style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                        每对非对角对称格 <Tex math="(m_{ij},\,m_{ji})" size={24} color={LAB.ink} />
                      </div>
                      <div style={{ marginTop: 10 }}>
                        {frame >= 500 ? (
                          <Tex
                            math="\text{恰有 } 3 \text{ 种} \;\Longrightarrow\; 3^{\frac{n(n-1)}{2}}"
                            size={29}
                            color={LAB.accent}
                          />
                        ) : (
                          <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: LAB.accent }}>
                            列出全部 4 种组合 ↓
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {frame >= 632 && (
                    <div
                      style={{
                        padding: '16px 20px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(215, 179, 108, 0.11)',
                        border: `1.5px solid ${LAB.gold}`,
                        opacity: easeOutQuart(prog(frame, 635, 16)),
                      }}
                    >
                      <div style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                        主对角线 <Tex math="n" size={24} color={LAB.gold} /> 格（填 0 或 1 都不违背）
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <Tex math="\text{各有 } 2 \text{ 种} \;\Longrightarrow\; 2^n" size={29} color={LAB.gold} />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, opacity: phaseBothIn }}>
                  <div
                    style={{
                      padding: '16px 20px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.05)',
                      border: `1.5px solid ${LAB.ruleStrong}`,
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                      非对角对称格
                    </div>
                    <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 29, fontWeight: 700, color: LAB.ink }}>
                      对称需同值，反对称禁 <Tex math="(1,1)" size={28} color={LAB.accent} />
                    </div>
                    {frame >= 1120 && (
                      <div style={{ marginTop: 8 }}>
                        <Tex math="\Longrightarrow \text{只能填 } (0,0) \text{（仅 1 种）}" size={26} color={LAB.accent} />
                      </div>
                    )}
                  </div>

                  {frame >= 1205 && (
                    <div
                      style={{
                        padding: '16px 20px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(215, 179, 108, 0.13)',
                        border: `1.5px solid ${LAB.gold}`,
                        opacity: easeOutQuart(prog(frame, 1208, 16)),
                      }}
                    >
                      <div style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                        仅剩主对角线 <Tex math="n" size={24} color={LAB.gold} /> 格任选
                      </div>
                      <div style={{ marginTop: 8 }}>
                        <Tex math="0 \text{ 或 } 1 \;\Longrightarrow\; 2^n" size={30} color={LAB.gold} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Lower Section: Phase 1 = 4-Combo Grid + Antisym Formula */}
          {!isBothPhase && frame >= 220 && (
            <div
              style={{
                marginTop: 32,
                opacity: 1 - phaseAntisymOut,
              }}
            >
              <PairComboGrid4
                frame={frame}
                revealFrames={[228, 325, 365, 414]}
                crossF={436}
              />

              {frame >= 818 && (
                <div
                  style={{
                    marginTop: 34,
                    padding: '28px 34px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(229, 75, 48, 0.14)',
                    border: `2.5px solid ${LAB.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: formulaPop.opacity,
                    transform: `translateY(${formulaPop.y.toFixed(1)}px) scale(${formulaPop.scale.toFixed(4)})`,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: LAB.gold }}>
                      主对角 × 非对角
                    </div>
                    <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: LAB.ink }}>
                      反对称关系总数
                    </div>
                  </div>
                  <Tex math="2^n \cdot 3^{\frac{n(n-1)}{2}}" size={52} color={LAB.accent} />
                </div>
              )}
            </div>
          )}

          {/* Lower Section: Phase 2 = Both Sym & Antisym Result + Compact Comparison */}
          {isBothPhase && (
            <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 26, opacity: phaseBothIn }}>
              {frame >= 1205 && (
                <div
                  style={{
                    padding: '30px 34px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(215, 179, 108, 0.14)',
                    border: `2.5px solid ${LAB.gold}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: bothPop.opacity,
                    transform: `translateY(${bothPop.y.toFixed(1)}px) scale(${bothPop.scale.toFixed(4)})`,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: LAB.muted }}>
                      非对角全锁 0 · 对角任选
                    </div>
                    <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: LAB.ink }}>
                      既对称又反对称
                    </div>
                  </div>
                  <Tex math="2^n \cdot 1^{\frac{n(n-1)}{2}} = 2^n" size={44} color={LAB.gold} />
                </div>
              )}

              {/* Comparison dock */}
              <div
                style={{
                  padding: '22px 28px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                  对比：反对称关系数
                </span>
                <Tex math="2^n \cdot 3^{\frac{n(n-1)}{2}}" size={36} color={LAB.accent} />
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
 * SCENE 05 — FUNC COUNT: 有限集函数计数三连（|A|=4, |B|=3，四球三箱 + 容斥满射）
 * local 0..1400f, Warm Paper
 * ============================================================================ */
export const Scene05FuncCount: React.FC<Ep14SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.2, rz: 0 },
    { f: 290, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 565, scale: 1.03, x: 0, y: -4, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 865, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 1320, scale: 1.04, x: 0, y: -8, rx: 2.2, ry: 0, rz: 0 },
    { f: 1400, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0, rz: 0 },
  ];

  const isSurjPhase = frame >= 860;
  const pAOut = easeInOutCubic(prog(frame, 846, 16));
  const pBIn = easeOutQuart(prog(frame, 862, 16));

  const ieRows = [
    {
      empty: 0 as const,
      label: '全部函数',
      sub: '3 箱随便放',
      math: '3^4 = 81',
      enterF: 988,
      accent: false,
    },
    {
      empty: 1 as const,
      label: '− 至少 1 箱空',
      sub: '选 1 箱空，余 2 箱放 4 球',
      math: '-\\binom{3}{1} 2^4 = -48',
      enterF: 1069,
      accent: true,
    },
    {
      empty: 2 as const,
      label: '+ 至少 2 箱空',
      sub: '多扣补回：全放进 1 箱',
      math: '+\\binom{3}{2} 1^4 = +3',
      enterF: 1187,
      accent: false,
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
            top: 120,
          }}
        >
          {/* Persistent Header */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.06em' }}>
                题型 03 · 有限集函数计数
              </div>
              <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
                4 球 3 箱，三连秒杀
              </div>
            </div>
            {frame >= 184 && (
              <div style={{ opacity: easeOutQuart(prog(frame, 188, 16)) }}>
                <Tex math="|A|=4,\; |B|=3" size={34} color={PAPER.accent} />
              </div>
            )}
          </div>
          <div style={{ marginTop: 6 }}>
            <HandUnderline width={460} frame={frame} startF={24} durF={20} />
          </div>

          {/* Phase A: All Functions + Injections (0..860) */}
          {!isSurjPhase && (
            <div style={{ marginTop: 32, opacity: 1 - pAOut }}>
              {frame >= 285 && (
                <div style={{ marginBottom: 28 }}>
                  <BallsBoxesRow
                    frame={frame}
                    mode={frame >= 561 ? 'inj' : 'all'}
                    enterStartF={frame >= 561 ? 565 : 292}
                  />
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {/* Question 1: All Functions A -> B */}
                {frame >= 288 && (
                  <div
                    style={{
                      position: 'relative',
                      padding: '24px 28px',
                      borderRadius: 14,
                      backgroundColor: frame < 561 ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
                      border: frame < 561 ? `2px solid ${PAPER.accent}` : `1px solid ${PAPER.ruleStrong}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 290, 16)),
                    }}
                  >
                    {frame < 561 && (
                      <HighlightSweep
                        frame={frame}
                        startF={396}
                        durF={18}
                        color="rgba(244, 226, 166, 0.44)"
                        style={{ left: 20, top: 18, width: 280, height: 38, zIndex: 0 }}
                      />
                    )}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
                        ① 全部函数 <Tex math="A \to B" size={34} color={PAPER.accent} />
                      </div>
                      <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>
                        4 个球各自任挑 3 个箱子（可重复）
                      </div>
                    </div>
                    {frame >= 395 && (
                      <div style={{ position: 'relative', zIndex: 1, opacity: easeOutQuart(prog(frame, 397, 16)) }}>
                        <Tex math="3^4 = 81" size={44} color={PAPER.accent} />
                      </div>
                    )}
                  </div>
                )}

                {/* Question 2: Injections B -> A */}
                {frame >= 561 && (
                  <div
                    style={{
                      position: 'relative',
                      padding: '24px 28px',
                      borderRadius: 14,
                      backgroundColor: 'rgba(217, 68, 41, 0.08)',
                      border: `2px solid ${PAPER.accent}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 563, 16)),
                    }}
                  >
                    <HighlightSweep
                      frame={frame}
                      startF={703}
                      durF={18}
                      color="rgba(244, 226, 166, 0.44)"
                      style={{ left: 20, top: 18, width: 280, height: 38, zIndex: 0 }}
                    />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
                        ② 单射 <Tex math="B \to A" size={34} color={PAPER.accent} />
                      </div>
                      <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>
                        一对一不能撞箱，依次选 4、3、2 位
                      </div>
                    </div>
                    {frame >= 703 && (
                      <div style={{ position: 'relative', zIndex: 1, opacity: easeOutQuart(prog(frame, 705, 16)) }}>
                        <Tex math="4 \times 3 \times 2 = 24" size={38} color={PAPER.accent} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Phase B: Surjections A -> B with Inclusion-Exclusion Empty Boxes (860..1400) */}
          {isSurjPhase && (
            <div style={{ marginTop: 30, opacity: pBIn }}>
              <div
                style={{
                  padding: '20px 26px',
                  borderRadius: 14,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.ink }}>
                  ③ 满射 <Tex math="A \to B" size={36} color={PAPER.accent} />
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                  3 个箱子一个都不能空 → 容斥扣空箱！
                </div>
              </div>

              {/* 3-row IE breakdown with visual 3-box icons */}
              <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 20 }}>
                {ieRows.map((r) => {
                  if (frame < r.enterF) return null;
                  const t = easeOutQuart(prog(frame, r.enterF, 16));
                  return (
                    <div
                      key={r.label}
                      style={{
                        padding: '20px 24px',
                        borderRadius: 12,
                        backgroundColor: r.accent ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
                        border: r.accent ? `2px solid ${PAPER.accent}` : `1.5px solid ${PAPER.ruleStrong}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                        opacity: t,
                        transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                        <EmptyBoxTriplet emptyCount={r.empty} frame={frame} startF={r.enterF + 6} />
                        <div>
                          <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: r.accent ? PAPER.accent : PAPER.ink }}>
                            {r.label}
                          </div>
                          <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
                            {r.sub}
                          </div>
                        </div>
                      </div>
                      <Tex math={r.math} size={34} color={r.accent ? PAPER.accent : PAPER.ink} />
                    </div>
                  );
                })}
              </div>

              {/* Final IE Result Banner */}
              {frame >= 1304 && (
                <div
                  style={{
                    position: 'relative',
                    marginTop: 28,
                    padding: '26px 28px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(217, 68, 41, 0.11)',
                    border: `2.5px solid ${PAPER.accent}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                    opacity: easeOutQuart(prog(frame, 1308, 16)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.muted }}>
                    满射个数公式（容斥汇总）
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Tex
                      math="3^4 - \binom{3}{1}2^4 + \binom{3}{2}1^4 = 81 - 48 + 3 = 36"
                      size={35}
                      color={PAPER.ink}
                    />
                    <HandOval
                      width={88}
                      height={62}
                      frame={frame}
                      startF={1332}
                      durF={18}
                      color={PAPER.accent}
                      strokeWidth={4.5}
                      style={{ position: 'absolute', right: -14, top: -10 }}
                    />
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
 * SCENE 06 — QUIZ: 截屏自测 3 道阶梯题 + 60f 严格尾帧锁定
 * local 0..660f (freeze at local f=600 -> global 6900, 60 frozen frames 6900..6959)
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep14SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 600;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.03, x: 0, y: 12, rx: 2.0, ry: -0.8, rz: 0 },
    { f: 180, scale: 1.01, x: 0, y: 2, rx: 1.0, ry: 0.4, rz: 0 },
    { f: 420, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      body: (
        <>
          已知集合 <Tex math="B" size={34} color={PAPER.ink} /> 的一个划分包含{' '}
          <Tex math="3" size={34} color={PAPER.ink} /> 个等价类，大小分别为{' '}
          <Tex math="2,\, 2,\, 3" size={34} color={PAPER.accent} />，直接写出由该划分诱导的等价关系{' '}
          <Tex math="R" size={34} color={PAPER.ink} /> 的有序对总数{' '}
          <Tex math="|R|" size={34} color={PAPER.accent} />。
        </>
      ),
      enterF: 122,
    },
    {
      idx: '02',
      tag: '矩阵计数实战',
      body: (
        <>
          对 <Tex math="3" size={34} color={PAPER.ink} /> 元集{' '}
          <Tex math="S = \{a,\, b,\, c\}" size={34} color={PAPER.ink} />，分别求出{' '}
          <Tex math="S" size={34} color={PAPER.ink} /> 上对称关系与反对称关系的个数（写幂次与数值）。
        </>
      ),
      enterF: 242,
    },
    {
      idx: '03',
      tag: '容斥满射',
      body: (
        <>
          设 <Tex math="|A| = 4,\; |B| = 2" size={34} color={PAPER.accent} />，用容斥原理求从{' '}
          <Tex math="A" size={34} color={PAPER.ink} /> 到{' '}
          <Tex math="B" size={34} color={PAPER.ink} /> 的满射个数。
        </>
      ),
      enterF: 368,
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
        breathIntensity={f >= 420 ? 0 : 0.7}
        paperTextureSrc={PAPER_TEXTURE}
      >
        {/* Strictly inside screenshot safe zone: left: 76, right: 110, top: 138..1120 */}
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

          {f >= 480 && (
            <div
              style={{
                marginTop: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 484, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                等价商集与矩阵计数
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
