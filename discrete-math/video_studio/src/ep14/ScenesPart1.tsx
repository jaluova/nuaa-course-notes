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
  HandCheck,
  HandCross,
  HandOval,
  HandStrike,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  CakePartitionBoard,
  ZoneMatrix3x3,
  ZoneMatrixMode,
} from './EquivCountPrimitives';

export interface Ep14SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 期末关系与计数两大失分王 (0..570f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep14SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 4, y: 22, rx: 3.0, ry: -1.6, rz: -0.1 },
    { f: 150, scale: 1.02, x: 0, y: 6, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 300, scale: 1.05, x: 0, y: -10, rx: 2.6, ry: 1.0, rz: 0.1 },
    { f: 405, scale: 1.01, x: 0, y: -8, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 525, scale: 1.04, x: 0, y: -6, rx: 2.2, ry: 0, rz: 0 },
    { f: 570, scale: 1.30, x: 0, y: 18, rx: 4.4, ry: -1.5, rz: 0, ease: 'cushioned' },
  ];

  const titleIn = easeOutQuart(prog(frame, 0, 18));
  const phaseAOut = easeInOutCubic(prog(frame, 384, 18));
  const phaseAOp = 1 - phaseAOut;
  const phaseBIn = easeOutQuart(prog(frame, 398, 18));

  const big2Pop = anticipatePop(frame, 404, 16, {
    dipScale: 0.92,
    overshootScale: 1.08,
    crouchY: 4,
  });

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
        {/* Phase A: Two Classic Exam Disasters */}
        {phaseAOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 150,
              opacity: phaseAOp,
              transform: `translateY(${(phaseAOut * -22).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                opacity: lerp(0.85, 1, titleIn),
                transform: `translateY(${lerp(16, 0, titleIn).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 68,
                  fontWeight: 700,
                  color: PAPER.ink,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.18,
                }}
              >
                等价商集与关系计数
              </div>
              <div style={{ marginTop: 10 }}>
                <HandUnderline width={560} frame={frame} startF={18} durF={22} strokeWidth={5} />
              </div>
              <div
                style={{
                  marginTop: 20,
                  fontFamily: FONT_SANS,
                  fontSize: 29,
                  fontWeight: 500,
                  color: PAPER.muted,
                }}
              >
                期末关系与计数两大失分王
              </div>
            </div>

            <div style={{ marginTop: 72, display: 'flex', flexDirection: 'column', gap: 48 }}>
              {/* Pitfall 1 */}
              {frame >= 92 && (
                <div
                  style={{
                    paddingBottom: 32,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 94, 16)),
                    transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 94, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                        01
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                        商集划分后总漏算
                      </span>
                    </div>
                    <Tex math="A/R \;\Rightarrow\; |R| =\, ?" size={36} color={PAPER.accent} />
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      fontFamily: FONT_SANS,
                      fontSize: 28,
                      color: PAPER.muted,
                    }}
                  >
                    切完等价类，有序对总数还是手忙脚乱数漏……
                  </div>
                </div>
              )}

              {/* Pitfall 2 */}
              {frame >= 232 && (
                <div
                  style={{
                    position: 'relative',
                    paddingBottom: 32,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 234, 16)),
                    transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 234, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                        02
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                        反对称与满射公式
                      </span>
                    </div>
                    <Tex math="2^n \cdot 3^{\frac{n(n-1)}{2}}" size={36} color={PAPER.ink} />
                  </div>
                  <div
                    style={{
                      position: 'relative',
                      marginTop: 22,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 29, color: PAPER.muted }}>
                      硬背 <Tex math="6" size={29} color={PAPER.muted} /> 条指数公式，一上考场全写混
                    </span>
                    <HandCross size={44} frame={frame} startF={344} durF={12} color={PAPER.accent} />
                    <HandStrike
                      width={520}
                      height={42}
                      frame={frame}
                      startF={330}
                      durF={16}
                      color={PAPER.accent}
                      strokeWidth={4.8}
                      style={{ top: 2, left: -4 }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phase B: Two Core Visual Weapons */}
        {frame >= 394 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 210,
              opacity: phaseBIn,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 132,
                  fontWeight: 700,
                  lineHeight: 0.95,
                  color: PAPER.accent,
                  transform: `scale(${big2Pop.scale.toFixed(4)}) translateY(${big2Pop.y.toFixed(1)}px)`,
                }}
              >
                2
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: PAPER.ink, lineHeight: 1.12 }}>
                  套底层直观图
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
                  一眼看透原理，考场现推永不背错
                </div>
              </div>
            </div>

            <div style={{ marginTop: 72, display: 'flex', flexDirection: 'column', gap: 46 }}>
              {frame >= 402 && (
                <div
                  style={{
                    paddingBottom: 32,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 404, 16)),
                    transform: `translateY(${lerp(20, 0, easeOutQuart(prog(frame, 404, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 36, fontWeight: 700, color: PAPER.accent }}>
                        01
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                        「切蛋糕」秒算商集
                      </span>
                    </div>
                    <Tex math="|R| = \sum |B_i|^2" size={34} color={PAPER.accent} />
                  </div>
                </div>
              )}

              {frame >= 438 && (
                <div
                  style={{
                    paddingBottom: 32,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 440, 16)),
                    transform: `translateY(${lerp(20, 0, easeOutQuart(prog(frame, 440, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 36, fontWeight: 700, color: PAPER.accent }}>
                        02
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                        「矩阵三分区」推公式
                      </span>
                    </div>
                    <Tex math="n + \binom{n}{2}\text{ 对}" size={34} color={PAPER.accent} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — EQUIV CAKE: 等价关系 3 行证法 + 切蛋糕商集 + |R| 秒算
 * local 0..1540f, Obsidian Lab
 * ============================================================================ */
export const Scene02EquivCake: React.FC<Ep14SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 0, y: 20, rx: 3.2, ry: -1.6, rz: 0 },
    { f: 180, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 520, scale: 1.03, x: 0, y: -6, rx: 2.4, ry: 0.8, rz: 0 },
    { f: 660, scale: 1.01, x: 0, y: 6, rx: 2.0, ry: -0.8, rz: 0 },
    { f: 1120, scale: 1.04, x: 0, y: -8, rx: 2.4, ry: 0.6, rz: 0 },
    { f: 1495, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0, rz: 0 },
    { f: 1540, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 1: Proof (0..648), Phase 2: Cake Partition + |R| + 3 Checkups (648..1540)
  const p1Out = easeInOutCubic(prog(frame, 634, 18));
  const p1Op = 1 - p1Out;
  const p2In = easeOutQuart(prog(frame, 650, 18));

  const proofRows = [
    {
      idx: '1',
      name: '自反性',
      math: 'x - x = 0 = 3 \\cdot 0 \\implies x\\,R\\,x',
      enterF: 262,
      checkF: 355,
    },
    {
      idx: '2',
      name: '对称性',
      math: 'x - y = 3k \\implies y - x = -3k \\implies y\\,R\\,x',
      enterF: 393,
      checkF: 488,
    },
    {
      idx: '3',
      name: '传递性',
      math: '(x-y)+(y-z) = 3(k+m) \\implies x\\,R\\,z',
      enterF: 520,
      checkF: 604,
    },
  ];

  const checkupItems = [
    { num: '①', title: '每块非空', tex: 'B_i \\neq \\varnothing', enterF: 1362 },
    { num: '②', title: '两两互斥', tex: 'B_i \\cap B_j = \\varnothing', enterF: 1406 },
    { num: '③', title: '并集为全集', tex: '\\bigcup B_i = A', enterF: 1447 },
  ];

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
        {/* Phase 1: Statement + 3-Line Standard Equivalence Proof */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 132,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -20).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent, letterSpacing: '0.08em' }}>
              题型 01
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 700, color: LAB.ink }}>
              等价关系与商集划分
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={480} frame={frame} startF={24} durF={20} color={LAB.accent} />
            </div>

            {/* Given Set & Relation */}
            {frame >= 114 && (
              <div
                style={{
                  marginTop: 42,
                  padding: '26px 32px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(243, 239, 231, 0.05)',
                  border: `1.5px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20,
                  opacity: easeOutQuart(prog(frame, 116, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>已知集合</span>
                  <Tex math="A = \{1,\,2,\,3,\,4,\,5,\,6,\,7,\,8\}" size={36} color={LAB.ink} />
                </div>
                {frame >= 166 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 16,
                      borderTop: `1px solid ${LAB.rule}`,
                      opacity: easeOutQuart(prog(frame, 168, 16)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>关系定义</span>
                    <Tex math="x\,R\,y \iff 3 \mid (x - y)" size={38} color={LAB.gold} />
                  </div>
                )}
              </div>
            )}

            {/* 3-line proof */}
            {frame >= 258 && (
              <div style={{ marginTop: 44 }}>
                <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: LAB.accent, marginBottom: 22 }}>
                  3 行标准证等价（直接照抄）
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                  {proofRows.map((row) => {
                    if (frame < row.enterF - 4) return null;
                    const t = easeOutQuart(prog(frame, row.enterF, 16));
                    return (
                      <div
                        key={row.idx}
                        style={{
                          paddingBottom: 24,
                          borderBottom: `1px solid ${LAB.rule}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 16,
                          opacity: t,
                          transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                            <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                              0{row.idx}
                            </span>
                            <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.ink }}>
                              {row.name}
                            </span>
                          </div>
                          <Tex math={row.math} size={31} color={LAB.ink} />
                        </div>
                        <HandCheck size={40} frame={frame} startF={row.checkF} durF={12} color={LAB.accent} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Cake Partition + |R| Instant Formula + 3 Partition Rules */}
        {frame >= 646 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 126,
              opacity: p2In,
              transform: `translateY(${lerp(16, 0, p2In).toFixed(1)}px)`,
            }}
          >
            {/* Section heading */}
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.gold, letterSpacing: '0.06em' }}>
                  切蛋糕求商集
                </div>
                <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
                  按除 <Tex math="3" size={50} color={LAB.accent} /> 余数切成 3 块
                </div>
              </div>
              <Tex math="A/R" size={44} color={LAB.accent} />
            </div>

            {/* Cake Board */}
            <div style={{ marginTop: 34 }}>
              <CakePartitionBoard
                frame={frame}
                enterStartF={656}
                sliceStartF={724}
                showSizeF={930}
                showSquareF={1135}
              />
            </div>

            {/* Quotient set formal expression */}
            {frame >= 800 && (
              <div
                style={{
                  marginTop: 28,
                  padding: '18px 24px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(243, 239, 231, 0.045)',
                  border: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: easeOutQuart(prog(frame, 804, 16)),
                }}
              >
                <Tex
                  math="A/R = \{\,\{1,4,7\},\; \{2,5,8\},\; \{3,6\}\,\}"
                  size={34}
                  color={LAB.ink}
                />
              </div>
            )}

            {/* Instant |R| count */}
            {frame >= 1025 && (
              <div
                style={{
                  position: 'relative',
                  marginTop: 30,
                  padding: '24px 28px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(229, 75, 48, 0.11)',
                  border: `2px solid ${LAB.accent}`,
                  opacity: easeOutQuart(prog(frame, 1028, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: LAB.gold }}>
                    块内两两配对 · 跨块 0 对
                  </span>
                  <Tex math="|R| = \sum |B_i|^2" size={32} color={LAB.ink} />
                </div>

                {frame >= 1125 && (
                  <div
                    style={{
                      position: 'relative',
                      marginTop: 18,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: easeOutQuart(prog(frame, 1128, 16)),
                    }}
                  >
                    <Tex
                      math="|R| = 3^2 + 3^2 + 2^2 = 9 + 9 + 4 = 22"
                      size={38}
                      color={LAB.ink}
                    />
                    <HandOval
                      width={92}
                      height={66}
                      frame={frame}
                      startF={1252}
                      durF={18}
                      color={LAB.accent}
                      strokeWidth={4.5}
                      style={{ position: 'absolute', right: 78, top: -10 }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Partition 3-point checkup */}
            {frame >= 1298 && (
              <div
                style={{
                  marginTop: 30,
                  paddingTop: 22,
                  borderTop: `1px solid ${LAB.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 1301, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.muted, marginBottom: 16 }}>
                  划分防坑体检 3 条：
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
                  {checkupItems.map((it) => {
                    const t = easeOutQuart(prog(frame, it.enterF, 14));
                    return (
                      <div
                        key={it.num}
                        style={{
                          padding: '14px 14px',
                          borderRadius: 10,
                          backgroundColor: 'rgba(243, 239, 231, 0.05)',
                          border: `1px solid ${LAB.rule}`,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 8,
                          opacity: t,
                          transform: `translateY(${lerp(12, 0, t).toFixed(1)}px)`,
                        }}
                      >
                        <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.ink }}>
                          <span style={{ color: LAB.accent }}>{it.num}</span> {it.title}
                        </div>
                        <Tex math={it.tex} size={25} color={LAB.gold} />
                      </div>
                    );
                  })}
                </div>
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
 * SCENE 03 — MATRIX ZONES: 关系矩阵三分区，一眼推 4 条基础公式
 * local 0..1440f, Warm Paper
 * ============================================================================ */
export const Scene03MatrixZones: React.FC<Ep14SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.2, rz: 0 },
    { f: 270, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 585, scale: 1.03, x: 0, y: -4, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 1066, scale: 1.04, x: 0, y: -8, rx: 2.4, ry: 0.8, rz: 0 },
    { f: 1400, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0, rz: 0 },
    { f: 1440, scale: 1.28, x: 0, y: 18, rx: 4.2, ry: -1.4, rz: 0, ease: 'cushioned' },
  ];

  const mode: ZoneMatrixMode =
    frame >= 1066
      ? 'sym'
      : frame >= 860
      ? 'irrefl'
      : frame >= 787
      ? 'refl'
      : frame >= 582
      ? 'all'
      : frame >= 268
      ? 'zones'
      : 'intro';

  const modeChangeF =
    mode === 'sym'
      ? 1066
      : mode === 'irrefl'
      ? 860
      : mode === 'refl'
      ? 787
      : mode === 'all'
      ? 582
      : mode === 'zones'
      ? 268
      : 0;

  const ledgerRows = [
    {
      id: 'all',
      label: '全部关系',
      note: 'n² 格各填 0 或 1',
      formula: '2^{n^2}',
      enterF: 582,
      active: mode === 'all',
    },
    {
      id: 'refl',
      label: '自反 / 反自反',
      note: '主对角锁全 1 / 全 0',
      formula: '2^{n^2 - n}',
      enterF: 787,
      active: mode === 'refl' || mode === 'irrefl',
    },
    {
      id: 'sym',
      label: '对称关系',
      note: '对角任填 · 每对同 (0,0)/(1,1)',
      formula: '2^n \\cdot 2^{\\frac{n(n-1)}{2}} = 2^{\\frac{n(n+1)}{2}}',
      enterF: 1066,
      active: mode === 'sym',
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
        exitStyle="zoom-dive"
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
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.06em' }}>
                题型 02 · 关系矩阵计数
              </div>
              <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
                矩阵三分区，现推不死背
              </div>
            </div>
            <Tex math="n \times n" size={38} color={PAPER.muted} />
          </div>

          <div style={{ marginTop: 6 }}>
            <HandUnderline width={480} frame={frame} startF={24} durF={20} />
          </div>

          {/* Centerpiece 3x3 Matrix */}
          <div style={{ marginTop: 28, display: 'flex', justifyContent: 'center' }}>
            <ZoneMatrix3x3
              surface="paper"
              frame={frame}
              mode={mode}
              enterStartF={158}
              modeChangeF={modeChangeF}
              cellSize={98}
            />
          </div>

          {/* Zone Explanation (shown before 582) */}
          {frame >= 268 && frame < 582 && (
            <div
              style={{
                marginTop: 38,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 24,
              }}
            >
              <div
                style={{
                  padding: '24px 24px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.09)',
                  border: `2px solid ${PAPER.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  opacity: easeOutQuart(prog(frame, 290, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.accent }}>
                  区 1 · 主对角线
                </div>
                <Tex math="n \text{ 个独立格}" size={34} color={PAPER.ink} />
                <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                  如 <Tex math="3\times 3" size={24} color={PAPER.muted} /> 中有 <Tex math="3" size={24} color={PAPER.accent} /> 格
                </div>
              </div>

              {frame >= 390 && (
                <div
                  style={{
                    padding: '24px 24px',
                    borderRadius: 14,
                    backgroundColor: PAPER.card,
                    border: `2px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    opacity: easeOutQuart(prog(frame, 392, 16)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                    区 2 · 非对角配对
                  </div>
                  <Tex math="\binom{n}{2} = \frac{n(n-1)}{2} \text{ 对}" size={32} color={PAPER.accent} />
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                    沿对角线成对镜像（A, B, C）
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Formula Ledger (shown from 582 onwards) */}
          {frame >= 582 && (
            <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 18 }}>
              {ledgerRows.map((row) => {
                if (frame < row.enterF) return null;
                const t = easeOutQuart(prog(frame, row.enterF, 16));
                return (
                  <div
                    key={row.id}
                    style={{
                      position: 'relative',
                      padding: '18px 24px',
                      borderRadius: 12,
                      backgroundColor: row.active ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
                      border: row.active ? `2px solid ${PAPER.accent}` : `1px solid ${PAPER.ruleStrong}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      opacity: t,
                      transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
                    }}
                  >
                    {row.active && (
                      <HighlightSweep
                        frame={frame}
                        startF={row.enterF + 6}
                        durF={18}
                        color="rgba(244, 226, 166, 0.42)"
                        style={{ left: 16, top: 14, width: 220, height: 36, zIndex: 0 }}
                      />
                    )}
                    <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: row.active ? PAPER.accent : PAPER.ink }}>
                        {row.label}
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                        {row.note}
                      </div>
                    </div>
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <Tex
                        math={row.formula}
                        size={row.id === 'sym' ? 32 : 40}
                        color={row.active ? PAPER.accent : PAPER.ink}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
