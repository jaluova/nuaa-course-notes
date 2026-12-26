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
  HandCross,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { ExpressionTreeViz, FaceDegreeGraphViz } from './GraphTreeDualPrimitives';

export interface Ep19SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 图论卷三道送分又最易丢分的小题，今天一集全补齐
 * Local frames: 0..500 (Global 0..500)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep19SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 6, y: 24, rx: 3.4, ry: -2.0, rz: -0.2 },
    { f: 110, scale: 1.02, x: 0, y: 8, rx: 2.4, ry: -0.8, rz: 0 },
    { f: 240, scale: 1.04, x: 0, y: -12, rx: 2.8, ry: 1.4, rz: 0.1 },
    { f: 420, scale: 1.02, x: 0, y: -18, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 482, scale: 1.04, x: 0, y: -10, rx: 2.4, ry: -0.4, rz: 0, ease: 'cushioned' },
  ];

  const titleT = easeOutQuart(prog(frame, 0, 18));
  const row1T = easeOutQuart(prog(frame, 140, 18));
  const row2T = easeOutQuart(prog(frame, 200, 18));
  const row3T = easeOutQuart(prog(frame, 312, 18));
  const footerT = easeOutQuart(prog(frame, 428, 18));

  const items = [
    {
      num: '01',
      title: '表达式树 · 波兰 / 逆波兰式',
      formula: '(a + b \\times c) \\div (d - e)',
      pain: '前后序总写反，括号去不干净',
      t: row1T,
      crossF: 168,
    },
    {
      num: '02',
      title: '面次数避坑 · 平面图对偶图',
      formula: '\\sum \\deg(R_i) = 2m,\\;\\; G^*',
      pain: '自环悬挂边漏度，外部面漏点星',
      t: row2T,
      crossF: 256,
    },
    {
      num: '03',
      title: '图点着色数 · 两步夹逼',
      formula: 'k \\le \\chi(G) \\le k',
      pain: '只涂颜色不证下界，直接扣一半',
      t: row3T,
      crossF: 368,
    },
  ];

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
            top: 148,
          }}
        >
          {/* Hero Editorial Title */}
          <div
            style={{
              opacity: lerp(0.82, 1, titleT),
              transform: `translateY(${lerp(18, 0, titleT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 64,
                fontWeight: 700,
                color: PAPER.ink,
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              表达式树、对偶图
              <br />与图点着色
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={420} frame={frame} startF={22} durF={22} strokeWidth={4.8} />
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 500,
                color: PAPER.muted,
                opacity: easeOutCubic(prog(frame, 52, 18)),
              }}
            >
              图论卷最爱拼盘的 3 道送分小题 · 也是最易丢分坑点
            </div>
          </div>

          {/* 3 Clean Pain-Point Rows */}
          <div style={{ marginTop: 46, display: 'flex', flexDirection: 'column', gap: 28 }}>
            {items.map((it) => (
              <div
                key={it.num}
                style={{
                  padding: '26px 32px',
                  backgroundColor: PAPER.card,
                  border: `1px solid ${PAPER.ruleStrong}`,
                  borderLeft: `6px solid ${PAPER.accent}`,
                  borderRadius: 12,
                  boxShadow: '0 10px 26px rgba(23, 23, 23, 0.04)',
                  opacity: it.t,
                  transform: `translateY(${lerp(20, 0, it.t).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 30,
                        fontWeight: 700,
                        color: PAPER.accent,
                      }}
                    >
                      {it.num}
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 34,
                        fontWeight: 700,
                        color: PAPER.ink,
                      }}
                    >
                      {it.title}
                    </span>
                  </div>
                  <HandCross size={36} frame={frame} startF={it.crossF} durF={12} color={PAPER.accent} />
                </div>

                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}
                >
                  <Tex math={it.formula} size={30} color={PAPER.ink} />
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 24,
                      fontWeight: 600,
                      color: PAPER.accent,
                    }}
                  >
                    {it.pain}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Payoff Banner */}
          {frame >= 424 && (
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                opacity: footerT,
                transform: `translateY(${lerp(14, 0, footerT).toFixed(1)}px)`,
              }}
            >
              <HandCheck size={42} frame={frame} startF={432} durF={14} color={PAPER.accent} />
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 40,
                  fontWeight: 700,
                  color: PAPER.ink,
                }}
              >
                3 套机械模板 · 今天一集全补齐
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
 * SCENE 02 — EXPR TREE: (a + b × c) ÷ (d - e) -> 波兰式 & 逆波兰式
 * Local frames: 0..1580 (Global 500..2080)
 * ============================================================================ */
export const Scene02ExprTree: React.FC<Ep19SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 320, scale: 1.03, x: 0, y: -4, rx: 2.2, ry: 1.0, rz: 0 },
    { f: 640, scale: 1.04, x: 0, y: -6, rx: 2.4, ry: -1.2, rz: 0 },
    { f: 1030, scale: 1.02, x: 0, y: -12, rx: 2.0, ry: 1.0, rz: 0 },
    { f: 1320, scale: 1.02, x: 0, y: -16, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 1560, scale: 1.06, x: 0, y: 8, rx: 3.0, ry: 0, rz: 0 },
  ];

  const titleT = easeOutQuart(prog(frame, 6, 18));
  const exprT = easeOutQuart(prog(frame, 148, 20));

  // Mnemonic overlay before tree builds (f=318..625)
  const ruleIn = easeOutQuart(prog(frame, 318, 20));
  const ruleOut = easeInOutCubic(prog(frame, 608, 22));
  const ruleOp = ruleIn * (1 - ruleOut);
  const nonCommT = easeOutQuart(prog(frame, 514, 18));

  // Tree visibility (from f=622 onward)
  const treeOp = easeOutQuart(prog(frame, 622, 18));

  // Traversal scanning state
  let scanMode: 'none' | 'pre' | 'post' = 'none';
  let scanCount = 0;
  if (frame >= 1032 && frame < 1308) {
    scanMode = 'pre';
    if (frame >= 1112) {
      scanCount = Math.min(9, Math.floor((frame - 1112) / 18) + 1);
    }
  } else if (frame >= 1308) {
    scanMode = 'post';
    if (frame >= 1370) {
      scanCount = Math.min(9, Math.floor((frame - 1370) / 14) + 1);
    }
  }

  const preTokens = ['\\div', '+', 'a', '\\times', 'b', 'c', '-', 'd', 'e'];
  const postTokens = ['a', 'b', 'c', '\\times', '+', 'd', 'e', '-', '\\div'];

  const preShownCount =
    frame >= 1308 ? 9 : frame >= 1112 ? Math.min(9, Math.floor((frame - 1112) / 18) + 1) : 0;
  const postShownCount =
    frame >= 1370 ? Math.min(9, Math.floor((frame - 1370) / 14) + 1) : 0;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="cut"
        exitStyle="whip-left"
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 112,
          }}
        >
          {/* Scene Title */}
          <div
            style={{
              opacity: titleT,
              transform: `translateY(${lerp(16, 0, titleT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: LAB.accent,
              }}
            >
              题型 01 · 表达式树
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: FONT_SERIF,
                fontSize: 52,
                fontWeight: 700,
                color: LAB.ink,
                lineHeight: 1.18,
              }}
            >
              秒写波兰式与逆波兰式
            </div>
          </div>

          {/* Mother Expression Bar */}
          <div
            style={{
              marginTop: 26,
              padding: '20px 30px',
              backgroundColor: LAB.card,
              border: `1px solid ${LAB.ruleStrong}`,
              borderLeft: `5px solid ${LAB.accent}`,
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: exprT,
              transform: `translateY(${lerp(14, 0, exprT).toFixed(1)}px)`,
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted, fontWeight: 600 }}>
              母题
            </span>
            <Tex math="(a + b \times c) \;\div\; (d - e)" size={48} color={LAB.ink} />
            <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.gold, fontWeight: 600 }}>
              中缀式
            </span>
          </div>

          {/* Phase A: Golden Tree-Building Rule (f=318..625) */}
          {ruleOp > 0.01 && (
            <div
              style={{
                marginTop: 64,
                display: 'flex',
                flexDirection: 'column',
                gap: 32,
                opacity: ruleOp,
                transform: `translateY(${(ruleOut * -22).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  padding: '34px 36px',
                  backgroundColor: LAB.bgSurface,
                  border: `1.5px solid ${LAB.accent}`,
                  borderRadius: 14,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 600,
                    color: LAB.accent,
                    letterSpacing: '0.04em',
                  }}
                >
                  建树唯一口诀
                </div>
                <div
                  style={{
                    marginTop: 14,
                    fontFamily: FONT_SERIF,
                    fontSize: 48,
                    fontWeight: 700,
                    color: LAB.ink,
                    lineHeight: 1.25,
                  }}
                >
                  最后算的放<span style={{ color: LAB.accent }}>树根</span>
                </div>
                <div
                  style={{
                    marginTop: 16,
                    fontFamily: FONT_SANS,
                    fontSize: 28,
                    color: LAB.muted,
                    lineHeight: 1.45,
                  }}
                >
                  运算符做分支节点 · 字母做叶子节点
                </div>
              </div>

              <div
                style={{
                  padding: '28px 36px',
                  backgroundColor: LAB.bgSurface,
                  border: `1.5px solid ${LAB.gold}`,
                  borderRadius: 14,
                  opacity: nonCommT,
                  transform: `translateY(${lerp(16, 0, nonCommT).toFixed(1)}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 700,
                    color: LAB.gold,
                  }}
                >
                  防写反铁律（减法 / 除法不满足交换律）
                </div>
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: FONT_SERIF,
                    fontSize: 36,
                    fontWeight: 700,
                    color: LAB.ink,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <span>被减数 / 被除数</span>
                  <Tex math="\Longrightarrow" size={34} color={LAB.gold} />
                  <span style={{ color: LAB.gold }}>必放左子树！</span>
                </div>
              </div>
            </div>
          )}

          {/* Phase B: Interactive Expression Tree + Polish / Reverse Polish Readouts */}
          {frame >= 618 && (
            <div style={{ marginTop: 22, opacity: treeOp }}>
              <ExpressionTreeViz
                frame={frame}
                scanMode={scanMode}
                scanCount={scanCount}
                showLeftHint={frame >= 896 && frame < 1030}
              />

              {/* Polish (Prefix) Output Row */}
              {frame >= 1030 && (
                <div
                  style={{
                    marginTop: 18,
                    padding: '18px 26px',
                    backgroundColor:
                      scanMode === 'pre' ? 'rgba(229, 75, 48, 0.12)' : LAB.card,
                    border: `1.5px solid ${
                      scanMode === 'pre' ? LAB.accent : LAB.ruleStrong
                    }`,
                    borderRadius: 12,
                    opacity: easeOutQuart(prog(frame, 1030, 16)),
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 23,
                        fontWeight: 700,
                        color: LAB.accent,
                      }}
                    >
                      波兰式（前缀 · 根 → 左 → 右）
                    </span>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 20,
                        color: LAB.muted,
                      }}
                    >
                      前序遍历
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18, minHeight: 50 }}>
                    {preTokens.map((tok, idx) => {
                      const shown = idx < preShownCount;
                      const isLatest = scanMode === 'pre' && idx === preShownCount - 1;
                      return (
                        <div
                          key={idx}
                          style={{
                            opacity: shown ? 1 : 0.14,
                            transform: isLatest ? 'scale(1.14)' : 'scale(1)',
                          }}
                        >
                          <Tex
                            math={tok}
                            size={44}
                            color={
                              isLatest
                                ? '#FFFFFF'
                                : shown
                                ? ['\\div', '+', '\\times', '-'].includes(tok)
                                  ? LAB.accent
                                  : LAB.ink
                                : LAB.soft
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Reverse Polish (Postfix) Output Row */}
              {frame >= 1308 && (
                <div
                  style={{
                    marginTop: 16,
                    padding: '18px 26px',
                    backgroundColor: 'rgba(215, 179, 108, 0.10)',
                    border: `1.5px solid ${LAB.gold}`,
                    borderRadius: 12,
                    opacity: easeOutQuart(prog(frame, 1308, 16)),
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 23,
                        fontWeight: 700,
                        color: LAB.gold,
                      }}
                    >
                      逆波兰式（后缀 · 左 → 右 → 根）
                    </span>
                    {frame >= 1506 ? (
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: 22,
                          fontWeight: 700,
                          color: LAB.gold,
                        }}
                      >
                        彻底去掉括号 ✓
                      </span>
                    ) : (
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 20,
                          color: LAB.muted,
                        }}
                      >
                        后序遍历
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18, minHeight: 50 }}>
                    {postTokens.map((tok, idx) => {
                      const shown = idx < postShownCount;
                      const isLatest = scanMode === 'post' && idx === postShownCount - 1;
                      return (
                        <div
                          key={idx}
                          style={{
                            opacity: shown ? 1 : 0.14,
                            transform: isLatest ? 'scale(1.14)' : 'scale(1)',
                          }}
                        >
                          <Tex
                            math={tok}
                            size={44}
                            color={
                              isLatest
                                ? '#FFFFFF'
                                : shown
                                ? ['\\div', '+', '\\times', '-'].includes(tok)
                                  ? LAB.gold
                                  : LAB.ink
                                : LAB.soft
                            }
                          />
                        </div>
                      );
                    })}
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
 * SCENE 03 — FACE DEGREE PITFALLS: 悬挂边（算2度）+ 自环（内1外1）+ 黄金双锁
 * Local frames: 0..1020 (Global 2080..3100)
 * ============================================================================ */
export const Scene03FaceDeg: React.FC<Ep19SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 245, scale: 1.05, x: -10, y: -4, rx: 2.6, ry: 1.6, rz: 0 },
    { f: 545, scale: 1.04, x: 8, y: 6, rx: 2.4, ry: -1.4, rz: 0 },
    { f: 720, scale: 1.02, x: 0, y: -14, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 1000, scale: 1.06, x: 0, y: 8, rx: 3.0, ry: 0, rz: 0 },
  ];

  const titleT = easeOutQuart(prog(frame, 6, 18));
  const pit1T = easeOutQuart(prog(frame, 244, 18));
  const pit2T = easeOutQuart(prog(frame, 543, 18));
  const lockT = easeOutQuart(prog(frame, 666, 18));
  const lock1T = easeOutCubic(prog(frame, 717, 16));
  const lock2T = easeOutCubic(prog(frame, 867, 16));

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
            top: 112,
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
                对偶前置避坑
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: FONT_SERIF,
                  fontSize: 52,
                  fontWeight: 700,
                  color: PAPER.ink,
                }}
              >
                数面次数的 2 大雷区
              </div>
              <div style={{ marginTop: 6 }}>
                <HandUnderline width={380} frame={frame} startF={24} durF={20} strokeWidth={4.5} />
              </div>
            </div>

            {frame >= 122 && (
              <div style={{ paddingBottom: 14, opacity: easeOutCubic(prog(frame, 122, 16)) }}>
                <Tex math="n = 4,\;\; m = 5,\;\; r = 3" size={30} color={PAPER.muted} />
              </div>
            )}
          </div>

          {/* 4-Vertex Planar Graph with 1 Self-Loop + 1 Pendant Edge */}
          <div style={{ marginTop: 18 }}>
            <FaceDegreeGraphViz
              frame={frame}
              enterF={122}
              pendantFocusF={244}
              pendantWalkF={377}
              loopFocusF={543}
              degShowF={666}
            />
          </div>

          {/* Two Pitfall Explanations */}
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                padding: '18px 26px',
                backgroundColor: PAPER.card,
                border: `1px solid ${frame >= 244 && frame < 543 ? PAPER.accent : PAPER.ruleStrong}`,
                borderLeft: `5px solid ${PAPER.accent}`,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: pit1T,
                transform: `translateY(${lerp(16, 0, pit1T).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.ink }}>
                <span style={{ color: PAPER.accent, fontWeight: 700 }}>坑 1 · 悬挂边（割边）</span>
                ：两侧同为外部面，正反走 2 趟
              </div>
              <Tex math="\Rightarrow 2\text{ 度}" size={32} color={PAPER.accent} />
            </div>

            <div
              style={{
                padding: '18px 26px',
                backgroundColor: PAPER.card,
                border: `1px solid ${frame >= 543 && frame < 666 ? PAPER.accent : PAPER.ruleStrong}`,
                borderLeft: `5px solid ${PAPER.ink}`,
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: pit2T,
                transform: `translateY(${lerp(16, 0, pit2T).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.ink }}>
                <span style={{ color: PAPER.ink, fontWeight: 700 }}>坑 2 · 自环</span>
                ：内部围出 1 度小面，外部面再贡献 1 度
              </div>
              <Tex math="1 + 1" size={32} color={PAPER.accent} />
            </div>
          </div>

          {/* Golden Double-Lock Verification Panel */}
          {frame >= 662 && (
            <div
              style={{
                marginTop: 22,
                padding: '22px 28px',
                backgroundColor: 'rgba(217, 68, 41, 0.06)',
                border: `1.5px solid ${PAPER.accent}`,
                borderRadius: 12,
                opacity: lockT,
                transform: `translateY(${lerp(16, 0, lockT).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 23,
                  fontWeight: 700,
                  color: PAPER.accent,
                  marginBottom: 14,
                }}
              >
                黄金验算双锁（算完立刻自查）
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: lock1T,
                  }}
                >
                  <Tex math="\sum \deg(R_i) = 1 + 3 + 6 = 10 = 2m" size={36} color={PAPER.ink} />
                  <HandCheck size={36} frame={frame} startF={812} durF={12} color={PAPER.accent} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: lock2T,
                  }}
                >
                  <Tex math="n - m + r = 4 - 5 + 3 = 2" size={36} color={PAPER.ink} />
                  <HandCheck size={36} frame={frame} startF={916} durF={12} color={PAPER.accent} />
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
