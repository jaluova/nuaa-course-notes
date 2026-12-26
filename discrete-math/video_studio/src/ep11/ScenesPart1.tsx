import React from 'react';
import { staticFile } from 'remotion';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { CameraKeyframe, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandOval,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { ProofStepCard, SqueezeMiniDiagram } from './LatticeProofPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep11SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 格的压轴大题只考两件事 (local 0..650f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep11SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 14, rx: 2.6, ry: -1.2, rz: 0 },
    { f: 180, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 450, scale: 1.03, x: 0, y: -8, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 650, scale: 1.02, x: 0, y: -10, rx: 1.8, ry: 0, rz: 0 },
  ];

  const titleT = easeOutQuart(prog(frame, 8, 18));
  const bone1T = easeOutQuart(prog(frame, 198, 18));
  const bone2T = easeOutQuart(prog(frame, 306, 18));
  const moveBannerT = easeOutQuart(prog(frame, 449, 16));
  const move1T = easeOutQuart(prog(frame, 535, 16));
  const move2T = easeOutQuart(prog(frame, 575, 16));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="cut"
        exitStyle="whip-left"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 122,
          }}
        >
          {/* Opening Hero Title */}
          <div
            style={{
              opacity: titleT,
              transform: `translateY(${lerp(18, 0, titleT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 27,
                fontWeight: 600,
                color: PAPER.muted,
                letterSpacing: '0.02em',
              }}
            >
              会看哈斯图判格，其实只打完半场
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SERIF,
                fontSize: 66,
                fontWeight: 700,
                color: PAPER.ink,
                lineHeight: 1.18,
              }}
            >
              格的代数证明
              <br />
              与布尔代数同构
            </div>
            <div style={{ marginTop: 12 }}>
              <HandUnderline width={420} frame={frame} startF={24} durF={20} double />
            </div>
          </div>

          {/* Two Exam Hard Bones */}
          <div style={{ marginTop: 46, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div
              style={{
                padding: '22px 26px',
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.58)',
                border: `1px solid ${PAPER.ruleStrong}`,
                borderLeft: `5px solid ${PAPER.ink}`,
                opacity: bone1T,
                transform: `translateY(${lerp(16, 0, bone1T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                  01
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
                  格的抽象不等式证明（保序性 · 分配不等式）
                </span>
              </div>
              <div style={{ marginTop: 14, paddingLeft: 44 }}>
                <Tex
                  math="(a \land b) \lor (a \land c) \;\preccurlyeq\; a \land (b \lor c)"
                  size={38}
                  color={PAPER.ink}
                />
              </div>
            </div>

            <div
              style={{
                padding: '22px 26px',
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.58)',
                border: `1px solid ${PAPER.ruleStrong}`,
                borderLeft: `5px solid ${PAPER.ink}`,
                opacity: bone2T,
                transform: `translateY(${lerp(16, 0, bone2T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                  02
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
                  有限布尔代数同构 + 子布尔代数体检
                </span>
              </div>
              <div style={{ marginTop: 14, paddingLeft: 44 }}>
                <Tex
                  math="\langle S_{30},\, \mid \rangle \;\cong\; \langle P(\{a,b,c\}),\, \subseteq \rangle"
                  size={38}
                  color={PAPER.ink}
                />
              </div>
            </div>
          </div>

          {/* Two Fixed Moves Solution Strip */}
          {frame >= 445 && (
            <div
              style={{
                marginTop: 44,
                paddingTop: 26,
                borderTop: `1.5px solid ${PAPER.ruleStrong}`,
                opacity: moveBannerT,
                transform: `translateY(${lerp(14, 0, moveBannerT).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  fontWeight: 600,
                  color: PAPER.muted,
                  marginBottom: 20,
                }}
              >
                全章压轴大题，其实只有 <span style={{ color: PAPER.accent, fontWeight: 700 }}>2 个固定动作</span>：
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div
                  style={{
                    padding: '20px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(217, 68, 41, 0.08)',
                    border: `1.5px solid ${PAPER.accent}`,
                    opacity: move1T,
                    transform: `translateY(${lerp(12, 0, move1T).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                    ACTION 01
                  </div>
                  <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: PAPER.ink }}>
                    两头夹逼
                  </div>
                  <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                    拆 <Tex math="\land / \lor" size={26} color={PAPER.accent} /> 证不等式
                  </div>
                </div>

                <div
                  style={{
                    padding: '20px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(217, 68, 41, 0.08)',
                    border: `1.5px solid ${PAPER.accent}`,
                    opacity: move2T,
                    transform: `translateY(${lerp(12, 0, move2T).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                    ACTION 02
                  </div>
                  <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: PAPER.ink }}>
                    质因数开关
                  </div>
                  <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                    秒写同构 + 查子布尔
                  </div>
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
 * SCENE 02 — ORDER KEY: 两头夹逼法则 (local 0..1330f, Obsidian Lab)
 * ============================================================================ */
export const Scene02OrderKey: React.FC<Ep11SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 900, scale: 1.02, x: 0, y: -10, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 1330, scale: 1.01, x: 0, y: -12, rx: 1.6, ry: 0, rz: 0 },
  ];

  const eq1T = easeOutCubic(prog(frame, 80, 14));
  const eq2T = easeOutCubic(prog(frame, 178, 14));
  const eq3T = easeOutCubic(prog(frame, 253, 14));
  const hintT = easeOutCubic(prog(frame, 318, 16));
  const downCardT = easeOutQuart(prog(frame, 483, 18));
  const upCardT = easeOutQuart(prog(frame, 898, 18));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-left"
        exitStyle="pull-out"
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
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.gold }}>
            动作 01 · 底层钥匙
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: FONT_SERIF,
              fontSize: 54,
              fontWeight: 700,
              color: LAB.ink,
            }}
          >
            两头夹逼法则
          </div>

          {/* 3 Equivalent Order Identities */}
          <div
            style={{
              marginTop: 22,
              padding: '22px 26px',
              borderRadius: 12,
              backgroundColor: 'rgba(243, 239, 231, 0.05)',
              border: `1px solid ${LAB.ruleStrong}`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ opacity: eq1T }}>
                <Tex math="a \preccurlyeq b" size={42} color={LAB.ink} />
              </div>
              <div style={{ opacity: eq2T }}>
                <Tex math="\iff" size={34} color={LAB.muted} />
              </div>
              <div style={{ opacity: eq2T }}>
                <Tex math="a \land b = a" size={42} color={LAB.gold} />
              </div>
              <div style={{ opacity: eq3T }}>
                <Tex math="\iff" size={34} color={LAB.muted} />
              </div>
              <div style={{ opacity: eq3T }}>
                <Tex math="a \lor b = b" size={42} color={LAB.accent} />
              </div>
            </div>

            {frame >= 314 && (
              <div
                style={{
                  marginTop: 16,
                  paddingTop: 14,
                  borderTop: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  fontWeight: 600,
                  opacity: hintT,
                }}
              >
                <span style={{ color: LAB.gold }}>
                  谁小，取下界（<Tex math="\land" size={26} color={LAB.gold} />）就留谁
                </span>
                <span style={{ color: LAB.accent }}>
                  谁大，取上界（<Tex math="\lor" size={26} color={LAB.accent} />）就留谁
                </span>
              </div>
            )}
          </div>

          {/* Two Universal Squeeze Rules */}
          <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Rule 1: 往下夹 */}
            {frame >= 480 && (
              <div
                style={{
                  padding: '22px 24px',
                  borderRadius: 14,
                  backgroundColor:
                    frame >= 788 && frame < 898
                      ? 'rgba(229, 75, 48, 0.11)'
                      : 'rgba(243, 239, 231, 0.04)',
                  border: `1.5px solid ${frame >= 788 && frame < 898 ? LAB.accent : LAB.ruleStrong}`,
                  borderLeft: `5px solid ${LAB.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 18,
                  opacity: downCardT,
                  transform: `translateY(${lerp(18, 0, downCardT).toFixed(1)}px)`,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: LAB.accent }}>
                      ① 往下夹
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                      右边出现 <Tex math="\land" size={26} color={LAB.gold} /> 就用它
                    </span>
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <Tex math="x \preccurlyeq y \land z" size={44} color={LAB.ink} />
                  </div>

                  {frame >= 630 && (
                    <div
                      style={{
                        marginTop: 14,
                        opacity: easeOutCubic(prog(frame, 634, 14)),
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted, marginRight: 10 }}>
                        只需证
                      </span>
                      <Tex math="x \preccurlyeq y \;\text{ 且 }\; x \preccurlyeq z" size={34} color={LAB.gold} />
                    </div>
                  )}

                  {frame >= 784 && (
                    <div
                      style={{
                        marginTop: 14,
                        fontFamily: FONT_SANS,
                        fontSize: 24,
                        fontWeight: 600,
                        color: LAB.ink,
                        lineHeight: 1.4,
                        opacity: easeOutCubic(prog(frame, 788, 14)),
                      }}
                    >
                      因 <Tex math="y \land z" size={28} color={LAB.accent} /> 是<span style={{ color: LAB.accent }}>最大</span>下界，共同下界 <Tex math="x" size={26} color={LAB.gold} /> 必不超过它
                    </div>
                  )}
                </div>

                <SqueezeMiniDiagram
                  mode="down"
                  frame={frame}
                  enterF={488}
                  splitF={634}
                  lockF={788}
                />
              </div>
            )}

            {/* Rule 2: 往上顶 */}
            {frame >= 894 && (
              <div
                style={{
                  padding: '22px 24px',
                  borderRadius: 14,
                  backgroundColor:
                    frame >= 1197
                      ? 'rgba(229, 75, 48, 0.11)'
                      : 'rgba(243, 239, 231, 0.04)',
                  border: `1.5px solid ${frame >= 1197 ? LAB.accent : LAB.ruleStrong}`,
                  borderLeft: `5px solid ${LAB.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 18,
                  opacity: upCardT,
                  transform: `translateY(${lerp(18, 0, upCardT).toFixed(1)}px)`,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: LAB.accent }}>
                      ② 往上顶
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                      左边出现 <Tex math="\lor" size={26} color={LAB.gold} /> 就用它
                    </span>
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <Tex math="x \lor y \preccurlyeq z" size={44} color={LAB.ink} />
                  </div>

                  {frame >= 1031 && (
                    <div
                      style={{
                        marginTop: 14,
                        opacity: easeOutCubic(prog(frame, 1035, 14)),
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted, marginRight: 10 }}>
                        只需证
                      </span>
                      <Tex math="x \preccurlyeq z \;\text{ 且 }\; y \preccurlyeq z" size={34} color={LAB.gold} />
                    </div>
                  )}

                  {frame >= 1193 && (
                    <div
                      style={{
                        marginTop: 14,
                        fontFamily: FONT_SANS,
                        fontSize: 24,
                        fontWeight: 600,
                        color: LAB.ink,
                        lineHeight: 1.4,
                        opacity: easeOutCubic(prog(frame, 1197, 14)),
                      }}
                    >
                      因 <Tex math="x \lor y" size={28} color={LAB.accent} /> 是<span style={{ color: LAB.accent }}>最小</span>上界，必不超过共同上界 <Tex math="z" size={26} color={LAB.gold} />
                    </div>
                  )}
                </div>

                <SqueezeMiniDiagram
                  mode="up"
                  frame={frame}
                  enterF={902}
                  splitF={1035}
                  lockF={1197}
                />
              </div>
            )}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — INEQUALITY PROOFS: 例1A 保序性 -> 例1B 分配不等式 (local 0..1690f, Warm Paper)
 * ============================================================================ */
export const Scene03IneqProof: React.FC<Ep11SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -0.9, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 868, scale: 1.04, x: 0, y: 8, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 1300, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 1690, scale: 1.01, x: 0, y: -8, rx: 1.6, ry: 0, rz: 0 },
  ];

  const isPhaseB = frame >= 864;
  const phaseAT = 1 - easeOutCubic(prog(frame, 854, 12));
  const phaseBT = easeOutQuart(prog(frame, 868, 16));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="pull-out"
        exitStyle="whip-left"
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
          {/* PHASE A: 例 1A 保序性 */}
          {!isPhaseB && (
            <div style={{ opacity: phaseAT }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                题型 01 · 例题 1A（保序性）
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 700, color: PAPER.ink }}>
                手把手写满分证明
              </div>

              {/* Problem Statement */}
              <div
                style={{
                  marginTop: 22,
                  padding: '22px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(255,255,255,0.62)',
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 88, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>
                  在任意格中，已知 <Tex math="a \preccurlyeq b,\;\; c \preccurlyeq d" size={34} color={PAPER.ink} />
                </div>
                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
                    求证：
                  </span>
                  <Tex math="a \land c \;\preccurlyeq\;" size={44} color={PAPER.ink} />
                  <span style={{ position: 'relative', display: 'inline-block', padding: '0 8px' }}>
                    <Tex math="b \land d" size={44} color={PAPER.accent} />
                    <HandOval
                      width={132}
                      height={58}
                      frame={frame}
                      startF={336}
                      durF={18}
                      color={PAPER.accent}
                      strokeWidth={3.8}
                      style={{ position: 'absolute', left: -4, top: -6 }}
                    />
                  </span>
                </div>
                {frame >= 336 && (
                  <div
                    style={{
                      marginTop: 14,
                      fontFamily: FONT_SANS,
                      fontSize: 25,
                      fontWeight: 700,
                      color: PAPER.accent,
                      opacity: easeOutCubic(prog(frame, 340, 14)),
                    }}
                  >
                    右边是 <Tex math="\land" size={28} color={PAPER.accent} /> → 立刻触发「往下夹」，拆成 2 行！
                  </div>
                )}
              </div>

              {/* Step-by-step proof */}
              <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <ProofStepCard
                  surface="paper"
                  frame={frame}
                  enterF={426}
                  stepNum="①"
                  title="先证它小于等于 b"
                  accentTitle="（下界定义 + 传递性）"
                  checkF={575}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Tex math="a \land c \preccurlyeq a \quad\text{且已知}\quad a \preccurlyeq b" size={33} color={PAPER.ink} />
                    {frame >= 525 && (
                      <div style={{ opacity: easeOutCubic(prog(frame, 529, 14)) }}>
                        <Tex math="\implies\;\; a \land c \preccurlyeq b" size={38} color={PAPER.accent} />
                      </div>
                    )}
                  </div>
                </ProofStepCard>

                <ProofStepCard
                  surface="paper"
                  frame={frame}
                  enterF={605}
                  stepNum="②"
                  title="同理证它小于等于 d"
                  checkF={735}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Tex math="a \land c \preccurlyeq c \quad\text{且已知}\quad c \preccurlyeq d" size={33} color={PAPER.ink} />
                    {frame >= 690 && (
                      <div style={{ opacity: easeOutCubic(prog(frame, 694, 14)) }}>
                        <Tex math="\implies\;\; a \land c \preccurlyeq d" size={38} color={PAPER.accent} />
                      </div>
                    )}
                  </div>
                </ProofStepCard>

                <ProofStepCard
                  surface="paper"
                  frame={frame}
                  enterF={763}
                  stepNum="③"
                  title="套「往下夹」直接收笔"
                  highlight
                  checkF={795}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <Tex math="a \land c \;\preccurlyeq\; b \land d" size={40} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                      对偶：<Tex math="a \lor c \preccurlyeq b \lor d" size={26} color={PAPER.ink} /> 同理
                    </span>
                  </div>
                </ProofStepCard>
              </div>
            </div>
          )}

          {/* PHASE B: 例 1B 分配不等式 */}
          {isPhaseB && (
            <div style={{ opacity: phaseBT, transform: `translateY(${lerp(16, 0, phaseBT).toFixed(1)}px)` }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                题型 01 · 例题 1B（分配不等式）
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 700, color: PAPER.ink }}>
                借保序性 + 往上顶秒杀
              </div>

              {/* Problem Statement */}
              <div
                style={{
                  marginTop: 22,
                  padding: '22px 24px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(255,255,255,0.62)',
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>
                  在任意格中，证明分配不等式：
                </div>
                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    flexWrap: 'nowrap',
                  }}
                >
                  <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px' }}>
                    <Tex math="(a \land b) \lor (a \land c)" size={38} color={PAPER.accent} />
                    <HandOval
                      width={300}
                      height={54}
                      frame={frame}
                      startF={1096}
                      durF={18}
                      color={PAPER.accent}
                      strokeWidth={3.6}
                      style={{ position: 'absolute', left: -2, top: -5 }}
                    />
                  </span>
                  <Tex math="\preccurlyeq\; a \land (b \lor c)" size={38} color={PAPER.ink} />
                </div>
                {frame >= 1096 && (
                  <div
                    style={{
                      marginTop: 14,
                      fontFamily: FONT_SANS,
                      fontSize: 25,
                      fontWeight: 700,
                      color: PAPER.accent,
                      opacity: easeOutCubic(prog(frame, 1100, 14)),
                    }}
                  >
                    左边是 <Tex math="\lor" size={28} color={PAPER.accent} /> → 立刻触发「往上顶」，拆成 2 块！
                  </div>
                )}
              </div>

              <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <ProofStepCard
                  surface="paper"
                  frame={frame}
                  enterF={1182}
                  stepNum="①"
                  title="先证左半块 ≼ 右式"
                  accentTitle="（直接套保序性）"
                  checkF={1380}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Tex math="a \preccurlyeq a \quad\text{且}\quad b \preccurlyeq b \lor c" size={33} color={PAPER.ink} />
                    {frame >= 1305 && (
                      <div style={{ opacity: easeOutCubic(prog(frame, 1309, 14)) }}>
                        <Tex math="\xrightarrow{\text{保序性}}\;\; a \land b \preccurlyeq a \land (b \lor c)" size={35} color={PAPER.accent} />
                      </div>
                    )}
                  </div>
                </ProofStepCard>

                <ProofStepCard
                  surface="paper"
                  frame={frame}
                  enterF={1426}
                  stepNum="②"
                  title="同理证右半块 ≼ 右式"
                  checkF={1485}
                >
                  <Tex math="a \preccurlyeq a,\; c \preccurlyeq b \lor c \implies a \land c \preccurlyeq a \land (b \lor c)" size={32} color={PAPER.ink} />
                </ProofStepCard>

                <ProofStepCard
                  surface="paper"
                  frame={frame}
                  enterF={1513}
                  stepNum="③"
                  title="套「往上顶」立刻合并，满分！"
                  highlight
                  checkF={1545}
                >
                  <Tex math="(a \land b) \lor (a \land c) \;\preccurlyeq\; a \land (b \lor c)" size={38} color={PAPER.accent} />
                </ProofStepCard>
              </div>

              {frame >= 1580 && (
                <div
                  style={{
                    marginTop: 20,
                    padding: '14px 20px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(23,23,23,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    fontFamily: FONT_SANS,
                    fontSize: 25,
                    fontWeight: 600,
                    color: PAPER.ink,
                    opacity: easeOutCubic(prog(frame, 1585, 14)),
                  }}
                >
                  <HandCheck size={28} frame={frame} startF={1590} durF={12} color={PAPER.accent} />
                  <span>
                    考场遇模不等式等其它格不等式，也是同套「拆{' '}
                    <Tex math="\land / \lor" size={26} color={PAPER.accent} /> · 两头夹逼」！
                  </span>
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
