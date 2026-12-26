import React from 'react';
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
  HandOval,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { Ep08SceneProps, PAPER_TEXTURE } from './ScenesPart1';
import {
  CollisionRadarBar,
  EquationTransformPlate,
  TermCancelGrid,
} from './RecurrencePrimitives';

/* ============================================================================
 * SCENE 04 — COLLISION WITH DOUBLE ROOT (Obsidian Lab, local 0..1310f)
 * ============================================================================ */
export const Scene04Collision: React.FC<Ep08SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.4, ry: -1.4, rz: 0 },
    { f: 340, scale: 1.01, x: 0, y: 0, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 690, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1120, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0.4, rz: 0 },
    { f: 1310, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
  ];

  // Phase 1: Collision alarm + upgrade to A n^2 2^n (0..670)
  const p1Out = easeInOutCubic(prog(frame, 652, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: Step-by-step substitution, divide by 2^(n-2), column cancel -> A = 1/2 (670..1310)
  const p2In = easeOutQuart(prog(frame, 673, 18));

  const upgradeT = easeOutQuart(prog(frame, 389, 16));
  const mulN2T = easeOutQuart(prog(frame, 453, 16));
  const finalAnsatzT = easeOutQuart(prog(frame, 539, 16));
  const solvePop = anticipatePop(frame, 1183, 16, {
    alreadyVisible: true,
    dipScale: 0.94,
    overshootScale: 1.06,
    crouchY: 2,
  });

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
        {/* Phase 1: Double-Root Collision Alarm & Ansatz Upgrade */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 118,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -22).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
              压轴高能 · 回到开场母题
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
              右边 <Tex math="2^n" size={52} color={LAB.accent} /> 正面撞车二重根！
            </div>

            <div style={{ marginTop: 28 }}>
              <EquationTransformPlate surface="lab" frame={frame} showRightAccent />
            </div>

            {/* Collision Radar Bar */}
            {frame >= 160 && (
              <div style={{ marginTop: 28 }}>
                <CollisionRadarBar
                  surface="lab"
                  frame={frame}
                  rootTitle="齐次二重特征根"
                  rootTex="q_1 = q_2 = 2"
                  rhsTitle="右边指数底数"
                  rhsTex="\beta = 2"
                  collided
                  verdictTitle="正面撞车二重根！"
                  verdictTex="e = 2"
                  leftF={164}
                  rightF={271}
                  verdictF={329}
                />
              </div>
            )}

            {/* Upgrade transformation: A*2^n -> * n^2 -> A n^2 2^n */}
            {frame >= 386 && (
              <div
                style={{
                  marginTop: 32,
                  padding: '24px 28px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1.5px solid ${frame >= 539 ? LAB.gold : LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                  opacity: upgradeT,
                  transform: `translateY(${lerp(16, 0, upgradeT).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted, marginBottom: 6 }}>
                      原本没撞车设
                    </div>
                    <Tex math="A \cdot 2^n" size={38} color={frame >= 453 ? LAB.muted : LAB.ink} />
                  </div>

                  {frame >= 450 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        opacity: mulN2T,
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                        撞二重 → 左乘
                      </span>
                      <Tex math="n^2" size={44} color={LAB.accent} />
                    </div>
                  )}
                </div>

                {frame >= 536 && (
                  <div
                    style={{
                      paddingTop: 18,
                      borderTop: `1px solid ${LAB.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: finalAnsatzT,
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.gold }}>
                      特解设法锁定：
                    </span>
                    <Tex math="H^*(n) = A {\color{#E54B30} n^2} \cdot 2^n" size={44} color={LAB.ink} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Full Unskipped Substitution & Column Cancellation */}
        {frame >= 670 && (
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
              <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: LAB.ink }}>
                代入化简 · 一步不跳
              </span>
              <Tex math="H^*(n) = A n^2 \cdot 2^n" size={30} color={LAB.gold} />
            </div>

            {/* Step 1: Raw substitution + Divide by 2^(n-2) */}
            <div
              style={{
                marginTop: 22,
                padding: '20px 22px',
                borderRadius: 14,
                backgroundColor: 'rgba(243, 239, 231, 0.04)',
                border: `1.5px solid ${LAB.ruleStrong}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <Tex
                math="A n^2 2^n - 4A(n-1)^2 2^{n-1} + 4A(n-2)^2 2^{n-2} = 2^n"
                size={27}
                color={LAB.muted}
              />

              {frame >= 736 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    opacity: easeOutCubic(prog(frame, 740, 14)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                    ↓ 两边同除以最小幂次
                  </span>
                  <Tex math="2^{n-2}" size={32} color={LAB.accent} />
                </div>
              )}

              {frame >= 812 && (
                <div style={{ opacity: easeOutQuart(prog(frame, 816, 16)) }}>
                  <Tex
                    math="4A n^2 - 8A(n-1)^2 + 4A(n-2)^2 = 4"
                    size={36}
                    color={LAB.ink}
                  />
                </div>
              )}
            </div>

            {/* Step 2: Column-Aligned Expansion & Cancellation Grid */}
            {frame >= 1082 && (
              <div style={{ marginTop: 24 }}>
                <TermCancelGrid
                  frame={frame}
                  enterF={1087}
                  cancelN2F={1130}
                  cancelNF={1156}
                  remainF={1183}
                />
              </div>
            )}

            {/* Step 3: Solve 8A = 4 => A = 1/2 */}
            {frame >= 1180 && (
              <div
                style={{
                  marginTop: 26,
                  padding: '22px 28px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(229, 75, 48, 0.14)',
                  border: `2px solid ${LAB.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 1183, 14)),
                  transform: `scale(${solvePop.scale.toFixed(4)})`,
                }}
              >
                <Tex math="8A = 4 \implies" size={42} color={LAB.ink} />
                <div style={{ position: 'relative', padding: '10px 22px' }}>
                  <Tex math="A = \frac{1}{2}" size={44} color={LAB.gold} />
                  <HandOval
                    width={194}
                    height={98}
                    frame={frame}
                    startF={1224}
                    durF={16}
                    color={LAB.accent}
                    strokeWidth={4}
                    style={{ position: 'absolute', left: -12, top: -10 }}
                  />
                </div>
                <Tex math="H^*(n) = \frac{1}{2} n^2 2^n" size={34} color={LAB.ink} />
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
 * SCENE 05 — COMBINE, INITIAL VALUES & 10s VERIFY (Warm Paper, local 0..1190f)
 * ============================================================================ */
export const Scene05FinishVerify: React.FC<Ep08SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.2, rz: 0 },
    { f: 360, scale: 1.01, x: 0, y: 0, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 840, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.4, rz: 0 },
    { f: 1190, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
  ];

  const combineT = easeOutQuart(prog(frame, 122, 16));
  const initT = easeOutQuart(prog(frame, 390, 16));
  const finalT = easeOutQuart(prog(frame, 692, 16));
  const verifyT = easeOutQuart(prog(frame, 836, 16));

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
            top: 112,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
            第三步 · 合体、代初值与验算
          </div>
          <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
            最后代初值，10 秒锁定满分
          </div>
          <div style={{ marginTop: 6 }}>
            <HandUnderline width={545} frame={frame} startF={22} durF={20} />
          </div>

          {/* Block 1: Full combined solution */}
          {frame >= 118 && (
            <div
              style={{
                marginTop: 26,
                padding: '22px 26px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                border: `1.5px solid ${PAPER.ruleStrong}`,
                opacity: combineT,
                transform: `translateY(${lerp(14, 0, combineT).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: PAPER.muted, marginBottom: 12 }}>
                ① 先合体：<Tex math="H(n) = \overline{H}(n) + H^*(n)" size={25} color={PAPER.ink} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Tex math="H(n) =" size={38} color={PAPER.ink} />
                {frame >= 162 && (
                  <span style={{ opacity: easeOutCubic(prog(frame, 164, 14)) }}>
                    <Tex math="(c_1 + c_2 n)\, 2^n" size={38} color={PAPER.ink} />
                  </span>
                )}
                {frame >= 278 && (
                  <span style={{ opacity: easeOutCubic(prog(frame, 281, 14)) }}>
                    <Tex math="+ \frac{1}{2} n^2 \cdot 2^n" size={38} color={PAPER.accent} />
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Block 2: Substitute initial values at the very end */}
          {frame >= 386 && (
            <div
              style={{
                marginTop: 20,
                padding: '22px 26px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                border: `1.5px solid ${PAPER.ruleStrong}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                opacity: initT,
                transform: `translateY(${lerp(14, 0, initT).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: PAPER.muted }}>
                ② 最后代初值：<Tex math="H(0) = 0,\;\; H(1) = 1" size={25} color={PAPER.ink} />
              </div>
              <div>
                <Tex math="n = 0:\;\; H(0) = c_1 = 0 \implies c_1 = 0" size={32} color={PAPER.ink} />
              </div>
              {frame >= 496 && (
                <div style={{ opacity: easeOutCubic(prog(frame, 500, 14)) }}>
                  <Tex
                    math="n = 1:\;\; H(1) = 2(0 + c_2) + \frac{1}{2}\cdot 1^2 \cdot 2 = 2c_2 + 1 = 1"
                    size={28}
                    color={PAPER.ink}
                  />
                </div>
              )}
              {frame >= 606 && (
                <div style={{ opacity: easeOutCubic(prog(frame, 610, 14)) }}>
                  <Tex math="\implies c_2 = 0" size={34} color={PAPER.accent} />
                </div>
              )}
            </div>
          )}

          {/* Block 3: Simplified Final Closed Form */}
          {frame >= 688 && (
            <div
              style={{
                marginTop: 20,
                padding: '22px 28px',
                borderRadius: 14,
                backgroundColor: 'rgba(217, 68, 41, 0.08)',
                border: `2px solid ${PAPER.accent}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: finalT,
                transform: `translateY(${lerp(14, 0, finalT).toFixed(1)}px)`,
              }}
            >
              <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                终解
              </span>
              <Tex math="H(n) = \frac{1}{2} n^2 2^n = n^2 \cdot 2^{n-1}" size={42} color={PAPER.ink} />
            </div>
          )}

          {/* Block 4: 10-second Exam Verification at n = 2 */}
          {frame >= 832 && (
            <div
              style={{
                marginTop: 22,
                padding: '20px 24px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                borderLeft: `5px solid ${PAPER.accent}`,
                borderTop: `1px solid ${PAPER.rule}`,
                borderRight: `1px solid ${PAPER.rule}`,
                borderBottom: `1px solid ${PAPER.rule}`,
                opacity: verifyT,
                transform: `translateY(${lerp(14, 0, verifyT).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 29, fontWeight: 700, color: PAPER.ink }}>
                  考场 10 秒验算：代 <Tex math="n = 2" size={29} color={PAPER.accent} />
                </span>
                {frame >= 1090 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ position: 'relative', fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                      <HighlightSweep
                        frame={frame}
                        startF={1094}
                        durF={16}
                        style={{ left: -4, right: -4, bottom: 2, height: 14, zIndex: 0 }}
                      />
                      <span style={{ position: 'relative', zIndex: 1 }}>8 = 8 满分锁死</span>
                    </span>
                    <HandCheck size={34} frame={frame} startF={1098} durF={12} color={PAPER.accent} />
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(23, 23, 23, 0.04)',
                    opacity: easeOutCubic(prog(frame, 926, 14)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: PAPER.muted, marginBottom: 6 }}>
                    原递推式直接算
                  </div>
                  <Tex math="4(1) - 4(0) + 4 = 8" size={28} color={PAPER.ink} />
                </div>

                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(217, 68, 41, 0.07)',
                    opacity: easeOutCubic(prog(frame, 1022, 14)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 21, fontWeight: 700, color: PAPER.accent, marginBottom: 6 }}>
                    代终解通项算
                  </div>
                  <Tex math="2^2 \times 2^1 = 8" size={28} color={PAPER.accent} />
                </div>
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
 * SCENE 06 — RECAP: 考场三步照抄清单 (Warm Paper, local 0..580f)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep08SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 280, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 580, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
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
      title: '齐次找特征根',
      tex: '(c_1 + \\cdots + c_e n^{e-1}) q^n',
      desc: (
        <>
          先把右边当成 <Tex math="0" size={26} color={PAPER.ink} />，遇到 <Tex math="e" size={26} color={PAPER.accent} /> 重根括号里必须乘到 <Tex math="n^{e-1}" size={26} color={PAPER.accent} />
        </>
      ),
      enterF: 65,
    },
    {
      num: '02',
      title: '非齐次查撞车',
      tex: 'n^e \\cdot H_0^*(n)',
      desc: (
        <>
          常数/多项式查 <Tex math="1" size={26} color={PAPER.ink} />、指数查 <Tex math="\beta" size={26} color={PAPER.ink} />；撞上 <Tex math="e" size={26} color={PAPER.accent} /> 重立刻左乘 <Tex math="n^e" size={26} color={PAPER.accent} />
        </>
      ),
      enterF: 242,
    },
    {
      num: '03',
      title: '合体再代初值',
      tex: 'H = \\overline{H} + H^*',
      desc: (
        <>
          先合体写全解，最后一步再代初值，顺手代 <Tex math="n = 2" size={26} color={PAPER.accent} /> 一秒验算
        </>
      ),
      enterF: 413,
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
            top: 174,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={14} durF={20} />
          </div>

          <div style={{ marginTop: 62, display: 'flex', flexDirection: 'column', gap: 46 }}>
            {steps.map((st) => {
              const t = easeOutQuart(prog(frame, st.enterF, 18));
              return (
                <div
                  key={st.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 24,
                    paddingBottom: 30,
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
                      width: 62,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                          {st.title}
                        </span>
                        <HandCheck size={32} frame={frame} startF={st.enterF + 12} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.tex} size={26} color={PAPER.accent} />
                    </div>
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.52 }}>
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
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题（全 KaTeX + 安全区 left:76, right:110, top:138..1120）
 * local 0..480f, FREEZE_LOCAL = 424 (last sub ends at 412 -> 56 frozen frames: 424..479)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep08SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 424;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 100, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 300, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒心算',
      body: (
        <>
          递推方程 <Tex math="H(n) - 6H(n-1) + 9H(n-2) = 0" size={30} color={PAPER.ink} /> 的特征根是多少？齐次通解怎么写？
        </>
      ),
      enterF: 88,
    },
    {
      idx: '02',
      tag: '撞车防坑',
      body: (
        <>
          若把第 1 题右边改成 <Tex math="3^n" size={32} color={PAPER.accent} />，即{' '}
          <Tex math="H(n) - 6H(n-1) + 9H(n-2) = 3^n" size={27} color={PAPER.ink} />，
          <br />
          特解 <Tex math="H^*(n)" size={30} color={PAPER.accent} /> 应该设成什么形式？（只需写出待定形式）
        </>
      ),
      enterF: 164,
    },
    {
      idx: '03',
      tag: '完整求解',
      body: (
        <>
          求解递推方程 <Tex math="H(n) - 3H(n-1) + 2H(n-2) = 0" size={30} color={PAPER.ink} />，初值 <Tex math="H(0)=1,\; H(1)=3" size={30} color={PAPER.accent} />。
        </>
      ),
      enterF: 238,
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
        breathIntensity={f >= 290 ? 0 : 0.7}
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
                      marginTop: 10,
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

          {f >= 316 && (
            <div
              style={{
                marginTop: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 320, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                递推方程 · 重根 · 撞车升阶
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
