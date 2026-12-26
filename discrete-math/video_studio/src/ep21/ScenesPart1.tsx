import React from 'react';
import { staticFile } from 'remotion';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { CameraKeyframe, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import {
  EditorialSubtitle,
  HandOval,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  CayleyTable4,
  OrderHopChain,
  SocksShoesVisual,
  StepProofCard,
} from './GroupHomoPrimitives';

export interface Ep21SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 代数系统最后 3 块高频考点 (Warm Paper, 0..480f)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep21SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 140, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: 0.8, rz: 0 },
    { f: 340, scale: 1.03, x: -4, y: -4, rx: 2.1, ry: 1.2, rz: 0 },
    { f: durationFrames, scale: 1.01, x: 0, y: 0, rx: 1.2, ry: 0, rz: 0 },
  ];

  const painPoints = [
    {
      num: '01',
      title: '有限群找全部子群',
      sub: '凭感觉凑集合，总漏掉某个非平凡真子群',
      formula: '|H| \\mid |G|',
      enterF: 78,
    },
    {
      num: '02',
      title: '同态 4 级辨析总混淆',
      sub: '同态 / 单同态 / 满同态 / 同构分不清边界',
      formula: 'f(a * b) = f(a) \\circ f(b)',
      enterF: 164,
    },
    {
      num: '03',
      title: '满同态保单位元证明',
      sub: '步骤写不全，总忘交代「为什么必须满射」',
      formula: 'f(e_A) = e_B',
      enterF: 286,
    },
  ];

  const titleT = easeOutQuart(prog(frame, 4, 18));
  const bannerT = easeOutQuart(prog(frame, 412, 18));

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
            top: 156,
          }}
        >
          {/* Editorial Title (no top fixed bar) */}
          <div
            style={{
              opacity: titleT,
              transform: `translateY(${lerp(22, 0, titleT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 27,
                fontWeight: 600,
                color: PAPER.accent,
                letterSpacing: '0.04em',
              }}
            >
              代数系统收官篇 · 最后 3 块高频考点
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SERIF,
                fontSize: 70,
                fontWeight: 900,
                color: PAPER.ink,
                lineHeight: 1.15,
              }}
            >
              有限群子群与代数同态
            </div>
            <div style={{ marginTop: 12 }}>
              <HandUnderline width={520} frame={frame} startF={18} durF={20} double />
            </div>
          </div>

          {/* 3 Pain Points */}
          <div style={{ marginTop: 58, display: 'flex', flexDirection: 'column', gap: 28 }}>
            {painPoints.map((pt) => {
              const t = easeOutQuart(prog(frame, pt.enterF, 18));
              return (
                <div
                  key={pt.num}
                  style={{
                    padding: '22px 26px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(251, 249, 244, 0.82)',
                    border: `1px solid ${PAPER.rule}`,
                    borderLeft: `5px solid ${PAPER.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 18,
                    opacity: t,
                    transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 30,
                          fontWeight: 700,
                          color: PAPER.accent,
                        }}
                      >
                        {pt.num}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_SERIF,
                          fontSize: 34,
                          fontWeight: 700,
                          color: PAPER.ink,
                        }}
                      >
                        {pt.title}
                      </span>
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        fontFamily: FONT_SANS,
                        fontSize: 25,
                        color: PAPER.muted,
                        lineHeight: 1.4,
                      }}
                    >
                      {pt.sub}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '10px 16px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(23, 23, 23, 0.045)',
                      flexShrink: 0,
                    }}
                  >
                    <Tex math={pt.formula} size={30} color={PAPER.ink} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Resolution Punchline */}
          {frame >= 408 && (
            <div
              style={{
                marginTop: 48,
                textAlign: 'center',
                opacity: bannerT,
                transform: `translateY(${lerp(16, 0, bannerT).toFixed(1)}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 40,
                  fontWeight: 800,
                  color: PAPER.accent,
                }}
              >
                一套清晰动作 · 一次全部收官
              </span>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — ORDER & SUBGROUPS: <Z_10^*, *_10> (Obsidian Lab, 0..1720f)
 * Phase A (0..608):   4x4 Cayley Table + Identity & Inverses
 * Phase B (610..1050): Element Orders (|1|=1, |9|=2, |3|=4, |7|=4)
 * Phase C (1052..1720): Lagrange's Theorem -> All 3 Subgroups
 * ============================================================================ */
export const Scene02OrderSubgroups: React.FC<Ep21SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.4, rz: 0 },
    { f: 350, scale: 1.03, x: 0, y: 0, rx: 1.8, ry: 1.0, rz: 0 },
    { f: 612, scale: 1.02, x: -4, y: 4, rx: 1.6, ry: -1.2, rz: 0 },
    { f: 1054, scale: 1.03, x: 4, y: 0, rx: 2.0, ry: 1.1, rz: 0 },
    { f: 1560, scale: 1.04, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
    { f: durationFrames, scale: 1.01, x: 0, y: 0, rx: 1.0, ry: 0, rz: 0 },
  ];

  const pAOut = 1 - easeOutCubic(prog(frame, 594, 16));
  const pBIn = easeOutQuart(prog(frame, 610, 18));
  const pBOut = 1 - easeOutCubic(prog(frame, 1036, 16));
  const pCIn = easeOutQuart(prog(frame, 1052, 18));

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
          {/* Scene Title Band (editorial, no fixed bar) */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
                题型 01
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
                有限群运算表、元素阶与子群
              </div>
            </div>

            {frame >= 175 && (
              <div
                style={{
                  padding: '10px 18px',
                  borderRadius: 10,
                  backgroundColor: 'rgba(215, 179, 108, 0.14)',
                  border: `1.5px solid ${LAB.gold}`,
                  opacity: easeOutCubic(prog(frame, 178, 16)),
                }}
              >
                <Tex math="\langle \mathbb{Z}_{10}^*, \otimes_{10} \rangle" size={32} color={LAB.gold} />
              </div>
            )}
          </div>

          {/* PHASE A: Cayley Table + Identity & Inverses */}
          {frame < 612 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                flexDirection: 'column',
                gap: 28,
                opacity: pAOut,
              }}
            >
              {/* Group set strip */}
              {frame >= 182 && (
                <div
                  style={{
                    padding: '16px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(243, 239, 231, 0.05)',
                    border: `1px solid ${LAB.ruleStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 184, 16)),
                  }}
                >
                  <Tex math="\mathbb{Z}_{10}^* = \{1,\; 3,\; 7,\; 9\}" size={38} color={LAB.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                    与 10 互素 · 模 10 乘法
                  </span>
                </div>
              )}

              {/* 4x4 Cayley Table */}
              <CayleyTable4
                frame={frame}
                enterF={344}
                highlightIdentityF={392}
                highlightInvF={464}
              />

              {/* Identity & Inverse Summary */}
              {frame >= 464 && (
                <div
                  style={{
                    padding: '18px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(229, 75, 48, 0.12)',
                    border: `1.5px solid ${LAB.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    opacity: easeOutQuart(prog(frame, 468, 16)),
                    transform: `translateY(${lerp(12, 0, easeOutQuart(prog(frame, 468, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.gold }}>
                      单位元
                    </span>
                    <Tex math="e = 1" size={34} color={LAB.gold} />
                  </div>
                  <div style={{ width: 1, height: 34, backgroundColor: LAB.ruleStrong }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
                      逆元
                    </span>
                    <Tex math="3^{-1}=7,\;\; 7^{-1}=3,\;\; 9^{-1}=9" size={32} color={LAB.ink} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PHASE B: Element Orders */}
          {frame >= 608 && frame < 1054 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                flexDirection: 'column',
                gap: 22,
                opacity: pBIn * pBOut,
                transform: `translateY(${lerp(16, 0, pBIn).toFixed(1)}px)`,
              }}
            >
              {/* Definition intuition box */}
              <div
                style={{
                  padding: '20px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(215, 179, 108, 0.12)',
                  borderLeft: `5px solid ${LAB.gold}`,
                  borderTop: `1px solid ${LAB.rule}`,
                  borderRight: `1px solid ${LAB.rule}`,
                  borderBottom: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                  什么叫元素的阶 <Tex math="|a|" size={30} color={LAB.gold} /> ？
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.ink, lineHeight: 1.4 }}>
                  反复自乘，<strong style={{ color: LAB.accent }}>首次回到单位元 1</strong> 所需的步数（最小正整数{' '}
                  <Tex math="k" size={28} color={LAB.ink} /> 使 <Tex math="a^k = 1" size={28} color={LAB.ink} />）
                </div>
              </div>

              {/* 4 Order Hop Chains */}
              <OrderHopChain
                frame={frame}
                enterF={728}
                elem={1}
                hops={[1]}
                order={1}
                noteTex="1^1 = 1"
              />
              <OrderHopChain
                frame={frame}
                enterF={774}
                elem={9}
                hops={[9, 1]}
                order={2}
                noteTex="9^2 = 81 \equiv 1"
                accent
              />
              <OrderHopChain
                frame={frame}
                enterF={882}
                elem={3}
                hops={[3, 9, 7, 1]}
                order={4}
                noteTex="3^4 = 81 \equiv 1"
              />
              <OrderHopChain
                frame={frame}
                enterF={1000}
                elem={7}
                hops={[7, 9, 3, 1]}
                order={4}
                noteTex="7^4 \equiv 1"
              />
            </div>
          )}

          {/* PHASE C: Lagrange's Theorem & Finding All Subgroups */}
          {frame >= 1050 && (
            <div
              style={{
                marginTop: 32,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
                opacity: pCIn,
                transform: `translateY(${lerp(18, 0, pCIn).toFixed(1)}px)`,
              }}
            >
              {/* Lagrange Hero Card */}
              <div
                style={{
                  padding: '22px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(21, 23, 30, 0.92)',
                  border: `1.5px solid ${LAB.gold}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: LAB.gold }}>
                    拉格朗日定理 · 锁定子群阶数
                  </span>
                  <Tex math="|H| \;\mid\; |G|" size={36} color={LAB.gold} />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: 12,
                    borderTop: `1px solid ${LAB.rule}`,
                  }}
                >
                  <Tex math="|\mathbb{Z}_{10}^*| = 4" size={34} color={LAB.ink} />
                  <span style={{ fontFamily: FONT_MONO, fontSize: 28, color: LAB.muted }}>⟹</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                      子群阶数只能是
                    </span>
                    <Tex math="|H| \in \{1,\; 2,\; 4\}" size={36} color={LAB.accent} />
                  </div>
                </div>
              </div>

              {/* Order 1 & Order 4: Trivial Subgroups */}
              {frame >= 1272 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 18,
                    opacity: easeOutQuart(prog(frame, 1274, 16)),
                    transform: `translateY(${lerp(14, 0, easeOutQuart(prog(frame, 1274, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      padding: '18px 22px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.05)',
                      border: `1px solid ${LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Tex math="|H| = 1" size={28} color={LAB.muted} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>平凡子群</span>
                    </div>
                    <Tex math="H_1 = \{1\}" size={38} color={LAB.ink} />
                  </div>

                  <div
                    style={{
                      padding: '18px 22px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.05)',
                      border: `1px solid ${LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Tex math="|H| = 4" size={28} color={LAB.muted} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>平凡子群（整群）</span>
                    </div>
                    <Tex math="H_3 = \mathbb{Z}_{10}^*" size={38} color={LAB.ink} />
                  </div>
                </div>
              )}

              {/* Order 2: Unique Non-trivial Proper Subgroup */}
              {frame >= 1420 && (
                <StepProofCard
                  surface="lab"
                  frame={frame}
                  enterF={1422}
                  stepNum="|H| = 2"
                  title="唯一非平凡真子群（必含 1 + 一个 2 阶元）"
                  highlight
                  checkF={1580}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.ink }}>
                        全群只有 <strong style={{ color: LAB.accent }}>9</strong> 的阶为 2
                      </span>
                      <Tex math="H_2 = \{1,\; 9\}" size={42} color={LAB.accent} />
                    </div>

                    {frame >= 1558 && (
                      <div
                        style={{
                          paddingTop: 12,
                          borderTop: `1px solid ${LAB.rule}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          opacity: easeOutCubic(prog(frame, 1560, 14)),
                        }}
                      >
                        <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.gold, fontWeight: 600 }}>
                          验封闭：
                        </span>
                        <Tex math="9 \otimes_{10} 9 = 81 \equiv 1 \in H_2" size={32} color={LAB.ink} />
                      </div>
                    )}
                  </div>
                </StepProofCard>
              )}

              {/* Final summary strip */}
              {frame >= 1618 && (
                <div
                  style={{
                    padding: '18px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(229, 75, 48, 0.16)',
                    border: `2px solid ${LAB.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 1620, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                    全部 3 个子群
                  </span>
                  <Tex math="\{1\},\;\;\; \{1,\; 9\},\;\;\; \mathbb{Z}_{10}^*" size={36} color={LAB.ink} />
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
 * SCENE 03 — GROUP LAWS: 穿脱鞋定理 + 左消去律 (Warm Paper, 0..1030f)
 * ============================================================================ */
export const Scene03GroupLaws: React.FC<Ep21SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.3, ry: 1.2, rz: 0 },
    { f: 340, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: -0.9, rz: 0 },
    { f: 710, scale: 1.03, x: 0, y: -6, rx: 2.0, ry: 1.0, rz: 0 },
    { f: durationFrames, scale: 1.01, x: 0, y: 0, rx: 1.1, ry: 0, rz: 0 },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="zoom-dive"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 128,
          }}
        >
          {/* Scene Title */}
          <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 800, color: PAPER.ink }}>
            群公理 2 行必考证明
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={420} frame={frame} startF={16} durF={18} />
          </div>

          <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 28 }}>
            {/* Card 1: Shoes-and-Socks Theorem */}
            <StepProofCard
              surface="paper"
              frame={frame}
              enterF={130}
              stepNum="①"
              title="穿脱鞋定理（逆元顺序必须倒过来）"
              highlight
              checkF={640}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Hero equation */}
                <div style={{ textAlign: 'center', padding: '6px 0' }}>
                  <Tex math="(a * b)^{-1} = b^{-1} * a^{-1}" size={46} color={PAPER.accent} />
                </div>

                {/* Socks-and-shoes intuition */}
                {frame >= 288 && (
                  <div
                    style={{
                      padding: '16px 18px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(23, 23, 23, 0.04)',
                      border: `1px solid ${PAPER.rule}`,
                    }}
                  >
                    <SocksShoesVisual frame={frame} enterF={290} />
                  </div>
                )}

                {/* 1-line Proof */}
                {frame >= 486 && (
                  <div
                    style={{
                      paddingTop: 14,
                      borderTop: `1px solid ${PAPER.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      opacity: easeOutQuart(prog(frame, 488, 16)),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                        考场 1 行证明（结合律）：
                      </span>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
                        对称方向同理
                      </span>
                    </div>

                    <div
                      style={{
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 10,
                        padding: '8px 0',
                      }}
                    >
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <Tex
                          math="(a * b) * (b^{-1} * a^{-1}) = a * (b * b^{-1}) * a^{-1}"
                          size={33}
                          color={PAPER.ink}
                        />
                        {frame >= 530 && (
                          <HandOval
                            width={142}
                            height={52}
                            frame={frame}
                            startF={532}
                            durF={16}
                            color={PAPER.accent}
                            strokeWidth={3.6}
                            style={{ position: 'absolute', right: 86, top: -6 }}
                          />
                        )}
                      </div>

                      {frame >= 596 && (
                        <div style={{ opacity: easeOutCubic(prog(frame, 598, 14)) }}>
                          <Tex math="= a * e * a^{-1} = a * a^{-1} = e" size={35} color={PAPER.accent} />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </StepProofCard>

            {/* Card 2: Left Cancellation Law */}
            {frame >= 710 && (
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={712}
                stepNum="②"
                title="左消去律（左右消去同理）"
                checkF={956}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ textAlign: 'center' }}>
                    <Tex math="a * b = a * c \;\;\Longrightarrow\;\; b = c" size={40} color={PAPER.ink} />
                  </div>

                  {frame >= 836 && (
                    <div
                      style={{
                        paddingTop: 12,
                        borderTop: `1px solid ${PAPER.rule}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 10,
                        opacity: easeOutQuart(prog(frame, 838, 16)),
                      }}
                    >
                      <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.accent }}>
                        两边同时左乘 <Tex math="a^{-1}" size={28} color={PAPER.accent} /> + 结合律
                      </div>
                      <Tex
                        math="a^{-1} * (a * b) = a^{-1} * (a * c)"
                        size={33}
                        color={PAPER.ink}
                      />
                      {frame >= 898 && (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 8,
                            opacity: easeOutCubic(prog(frame, 900, 14)),
                          }}
                        >
                          <Tex
                            math="(a^{-1} * a) * b = (a^{-1} * a) * c"
                            size={31}
                            color={PAPER.ink}
                          />
                          <Tex
                            math="e * b = e * c \;\;\Longrightarrow\;\; b = c"
                            size={34}
                            color={PAPER.accent}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </StepProofCard>
            )}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
