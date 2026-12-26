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
  HandCheck,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { Ep19SceneProps } from './ScenesPart1';
import { DualGraphConstructionViz, WheelColoringViz } from './GraphTreeDualPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — DUAL GRAPH G*: 3步手把手画对偶图（四边形 + 对角线）
 * Local frames: 0..1440 (Global 3100..4540)
 * ============================================================================ */
export const Scene04DualGraph: React.FC<Ep19SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 375, scale: 1.03, x: 0, y: -4, rx: 2.2, ry: 1.0, rz: 0 },
    { f: 760, scale: 1.04, x: -6, y: -6, rx: 2.4, ry: -1.2, rz: 0 },
    { f: 1000, scale: 1.02, x: 0, y: -14, rx: 2.0, ry: 0.8, rz: 0 },
    { f: 1420, scale: 1.06, x: 0, y: 8, rx: 3.0, ry: 0, rz: 0 },
  ];

  const titleT = easeOutQuart(prog(frame, 6, 18));
  const step12Out = easeInOutCubic(prog(frame, 982, 18));
  const step1T = easeOutQuart(prog(frame, 371, 18));
  const step2T = easeOutQuart(prog(frame, 593, 18));

  const eqPanelT = easeOutQuart(prog(frame, 995, 18));
  const eq1T = easeOutCubic(prog(frame, 1072, 14));
  const eq2T = easeOutCubic(prog(frame, 1144, 14));
  const eq3T = easeOutCubic(prog(frame, 1211, 14));
  const warnT = easeOutQuart(prog(frame, 1336, 16));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="whip-left"
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 110,
          }}
        >
          {/* Scene Title */}
          <div
            style={{
              opacity: titleT,
              transform: `translateY(${lerp(16, 0, titleT).toFixed(1)}px)`,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 24,
                  fontWeight: 700,
                  color: LAB.accent,
                  letterSpacing: '0.06em',
                }}
              >
                题型 02 · 平面图对偶
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SERIF,
                  fontSize: 50,
                  fontWeight: 700,
                  color: LAB.ink,
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 14,
                }}
              >
                <span>手把手画对偶图</span>
                <Tex math="G^*" size={50} color={LAB.accent} />
              </div>
            </div>

            {frame >= 128 && (
              <div style={{ paddingBottom: 8, opacity: easeOutCubic(prog(frame, 128, 16)) }}>
                <Tex math="n = 4,\; m = 5,\; r = 3" size={28} color={LAB.muted} />
              </div>
            )}
          </div>

          {/* Interactive Dual Construction Diagram */}
          <div style={{ marginTop: 18 }}>
            <DualGraphConstructionViz
              frame={frame}
              primalEnterF={128}
              facesLabelF={244}
              starsInnerF={374}
              starOuterF={523}
              dualDiagF={756}
              dualOuterRightF={838}
              dualOuterLeftF={898}
              dimPrimalF={995}
            />
          </div>

          {/* Steps 1 & 2 Live Action Tracker (f=371..995) */}
          {frame >= 368 && step12Out < 0.99 && (
            <div
              style={{
                marginTop: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                opacity: 1 - step12Out,
                transform: `translateY(${(step12Out * -16).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  padding: '22px 28px',
                  backgroundColor: frame < 593 ? 'rgba(229, 75, 48, 0.12)' : LAB.card,
                  border: `1.5px solid ${frame < 593 ? LAB.accent : LAB.ruleStrong}`,
                  borderRadius: 12,
                  opacity: step1T,
                  transform: `translateY(${lerp(16, 0, step1T).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                    第 1 步 · 面里点星
                  </span>
                  <Tex math="R_1, R_2, R_0 \;\to\; v_1^*, v_2^*, v_0^*" size={28} color={LAB.gold} />
                </div>
                <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 25, color: LAB.ink }}>
                  每个面放 1 颗对偶顶点——<span style={{ color: LAB.gold, fontWeight: 700 }}>外部面 <Tex math="R_0" size={26} color={LAB.gold} /> 绝不能漏！</span>
                </div>
              </div>

              {frame >= 590 && (
                <div
                  style={{
                    padding: '22px 28px',
                    backgroundColor: 'rgba(229, 75, 48, 0.12)',
                    border: `1.5px solid ${LAB.accent}`,
                    borderRadius: 12,
                    opacity: step2T,
                    transform: `translateY(${lerp(16, 0, step2T).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                      第 2 步 · 跨边连虚线
                    </span>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 22, color: LAB.muted }}>
                      1 边穿 1 虚
                    </span>
                  </div>
                  <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 25, color: LAB.ink }}>
                    原图每条边穿 1 条虚线，接通两侧面的星（连出 2 组平行边）
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Three Golden Dual Equations (f=995..end) */}
          {frame >= 992 && (
            <div
              style={{
                marginTop: 18,
                padding: '24px 30px',
                backgroundColor: LAB.card,
                border: `1.5px solid ${LAB.gold}`,
                borderRadius: 14,
                opacity: eqPanelT,
                transform: `translateY(${lerp(18, 0, eqPanelT).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 25,
                  fontWeight: 700,
                  color: LAB.gold,
                  marginBottom: 16,
                }}
              >
                第 3 步 · 核对三大等式
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: eq1T,
                  }}
                >
                  <Tex math="n^* = r = 3" size={36} color={LAB.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>
                    对偶点数 = 原图面数
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: eq2T,
                  }}
                >
                  <Tex math="m^* = m = 5" size={36} color={LAB.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>
                    对偶边数 = 原图边数
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: eq3T,
                  }}
                >
                  <Tex math="d(v_i^*) = \deg(R_i):\;\; 3,\; 3,\; 4" size={34} color={LAB.gold} />
                  <HandCheck size={34} frame={frame} startF={1255} durF={12} color={LAB.gold} />
                </div>
              </div>

              {frame >= 1334 && (
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 14,
                    borderTop: `1px solid ${LAB.rule}`,
                    fontFamily: FONT_SANS,
                    fontSize: 26,
                    fontWeight: 700,
                    color: LAB.accent,
                    opacity: warnT,
                  }}
                >
                  切记：对偶图允许有平行边与自环！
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
 * SCENE 05 — VERTEX COLORING: 点着色数 χ(G) 两步夹逼法（母题：轮图 W_4）
 * Local frames: 0..1130 (Global 4540..5670)
 * ============================================================================ */
export const Scene05Coloring: React.FC<Ep19SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 295, scale: 1.04, x: 0, y: -4, rx: 2.4, ry: 1.2, rz: 0 },
    { f: 550, scale: 1.03, x: 0, y: -10, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 885, scale: 1.02, x: 0, y: -14, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 1110, scale: 1.06, x: 0, y: 8, rx: 3.0, ry: 0, rz: 0 },
  ];

  const titleT = easeOutQuart(prog(frame, 6, 18));
  const step1T = easeOutQuart(prog(frame, 290, 18));
  const lbT = easeOutCubic(prog(frame, 462, 16));
  const step2T = easeOutQuart(prog(frame, 544, 18));
  const ubT = easeOutCubic(prog(frame, 754, 16));
  const finalT = easeOutQuart(prog(frame, 879, 18));
  const warnT = easeOutCubic(prog(frame, 951, 16));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="whip-left"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 110,
          }}
        >
          {/* Scene Title */}
          <div
            style={{
              opacity: titleT,
              transform: `translateY(${lerp(16, 0, titleT).toFixed(1)}px)`,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 23,
                  fontWeight: 700,
                  color: PAPER.accent,
                  letterSpacing: '0.06em',
                }}
              >
                题型 03 · 图点着色
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SERIF,
                  fontSize: 50,
                  fontWeight: 700,
                  color: PAPER.ink,
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 12,
                }}
              >
                <span>点着色数</span>
                <Tex math="\chi(G)" size={48} color={PAPER.accent} />
                <span>两步夹逼</span>
              </div>
              <div style={{ marginTop: 6 }}>
                <HandUnderline width={430} frame={frame} startF={24} durF={20} strokeWidth={4.5} />
              </div>
            </div>

            {frame >= 133 && (
              <div style={{ paddingBottom: 14, opacity: easeOutCubic(prog(frame, 133, 16)) }}>
                <Tex math="W_4\;(5\text{ 点轮图})" size={28} color={PAPER.muted} />
              </div>
            )}
          </div>

          {/* Wheel Graph W_4 Visualizer */}
          <div style={{ marginTop: 18 }}>
            <WheelColoringViz
              frame={frame}
              enterF={133}
              k3StartF={292}
              colorV0F={546}
              colorGoldF={668}
              colorWhiteF={716}
            />
          </div>

          {/* Two-Step Squeeze Proof Cards */}
          <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Step 1: Lower Bound */}
            <div
              style={{
                padding: '18px 26px',
                backgroundColor: PAPER.card,
                border: `1.5px solid ${frame >= 290 && frame < 544 ? PAPER.accent : PAPER.ruleStrong}`,
                borderLeft: `5px solid ${PAPER.accent}`,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: step1T,
                transform: `translateY(${lerp(16, 0, step1T).toFixed(1)}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                  第 1 步 · 定下界（找团 / 奇圈）
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.ink }}>
                  含三角形 <Tex math="K_3" size={26} color={PAPER.accent} />（<Tex math="v_0\text{-}v_1\text{-}v_2" size={24} color={PAPER.muted} /> 两两相邻）
                </div>
              </div>
              <div style={{ opacity: lbT }}>
                <Tex math="\chi(W_4) \ge 3" size={38} color={PAPER.accent} />
              </div>
            </div>

            {/* Step 2: Upper Bound */}
            <div
              style={{
                padding: '18px 26px',
                backgroundColor: PAPER.card,
                border: `1.5px solid ${frame >= 544 && frame < 879 ? PAPER.accent : PAPER.ruleStrong}`,
                borderLeft: `5px solid ${PAPER.ink}`,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: step2T,
                transform: `translateY(${lerp(16, 0, step2T).toFixed(1)}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.ink }}>
                  第 2 步 · 给方案定上界
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.ink }}>
                  中心红 + 外圈偶圈金/白交替，相邻全异色
                </div>
              </div>
              <div style={{ opacity: ubT }}>
                <Tex math="\chi(W_4) \le 3" size={38} color={PAPER.ink} />
              </div>
            </div>
          </div>

          {/* Final Squeeze Verdict + Exam Pitfall Warning */}
          {frame >= 876 && (
            <div
              style={{
                marginTop: 20,
                padding: '20px 28px',
                backgroundColor: 'rgba(217, 68, 41, 0.08)',
                border: `1.5px solid ${PAPER.accent}`,
                borderRadius: 12,
                opacity: finalT,
                transform: `translateY(${lerp(16, 0, finalT).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <Tex math="\therefore\;\; \chi(W_4) = 3" size={44} color={PAPER.accent} />
                  <HandCheck size={40} frame={frame} startF={890} durF={12} color={PAPER.accent} />
                </div>
                <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
                  下界 + 构造，两步夹死！
                </span>
              </div>

              {frame >= 948 && (
                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 12,
                    borderTop: `1px solid rgba(217, 68, 41, 0.25)`,
                    fontFamily: FONT_SANS,
                    fontSize: 25,
                    fontWeight: 700,
                    color: PAPER.accent,
                    opacity: warnT,
                  }}
                >
                  考场红线：只涂色不写「为何 2 色不够」，必扣证明分！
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
 * SCENE 06 — QUIZ: 截屏自测 3 道阶梯题（安全区 + 最后 65 帧完全静止）
 * Local frames: 0..660 (Global 5670..6330), FREEZE_LOCAL = 595 -> Global 6265
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep19SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  // Last subtitle ends at local f=581 (fade-out finishes at 586).
  // Freezing at f=595 gives 65 completely static frames (595..659 => global 6265..6329 >= 55f).
  const FREEZE_LOCAL = 595;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.03, x: 0, y: 12, rx: 2.0, ry: -0.8, rz: 0 },
    { f: 90, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: 520, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      body: (
        <>
          写出算术表达式 <Tex math="(a + b) \times (c - d)" size={34} color={PAPER.accent} />{' '}
          的波兰式（前缀）与逆波兰式（后缀）。
        </>
      ),
      enterF: 90,
    },
    {
      idx: '02',
      tag: '对偶参数速算',
      body: (
        <>
          若简单连通平面图 <Tex math="G" size={34} color={PAPER.ink} /> 有{' '}
          <Tex math="n = 6" size={34} color={PAPER.accent} /> 个顶点、
          <Tex math="m = 9" size={34} color={PAPER.accent} /> 条边，求其对偶图{' '}
          <Tex math="G^*" size={34} color={PAPER.ink} /> 的顶点数{' '}
          <Tex math="n^*" size={34} color={PAPER.accent} /> 与边数{' '}
          <Tex math="m^*" size={34} color={PAPER.accent} />。
        </>
      ),
      enterF: 264,
    },
    {
      idx: '03',
      tag: '着色数夹逼',
      body: (
        <>
          求 <Tex math="5" size={34} color={PAPER.ink} /> 阶奇圈{' '}
          <Tex math="C_5" size={34} color={PAPER.accent} /> 的点着色数{' '}
          <Tex math="\chi(C_5)" size={34} color={PAPER.accent} />，并简述为何{' '}
          <Tex math="2" size={34} color={PAPER.ink} /> 种颜色不够。
        </>
      ),
      enterF: 378,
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
        breathIntensity={f >= 480 ? 0 : 0.65}
        paperTextureSrc={PAPER_TEXTURE}
      >
        {/* Safe zone: left 76, right 110, top 138..1120 */}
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
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 32,
                        fontWeight: 700,
                        color: PAPER.accent,
                      }}
                    >
                      {q.idx}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 24,
                        fontWeight: 600,
                        color: PAPER.muted,
                      }}
                    >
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

          {f >= 478 && (
            <div
              style={{
                marginTop: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 482, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                表达式树 · 对偶图 · 点着色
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
