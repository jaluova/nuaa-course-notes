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
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  BowTieSplitDiagram,
  PentagonC5Diagram,
  SevenBridgesCompare,
  ThreeGraphsTriptych,
} from './SpecialGraphPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep07SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK (Warm Paper, local 0..560f)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep07SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 160, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 390, scale: 1.03, x: 0, y: -10, rx: 2.2, ry: -0.5, rz: 0 },
    { f: 560, scale: 1.12, x: 0, y: -18, rx: 3.0, ry: 0, rz: 0 },
  ];

  const titleIn = easeOutQuart(prog(frame, 6, 18));
  const bannerIn = easeOutQuart(prog(frame, 402, 18));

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
            top: 136,
          }}
        >
          {/* Main Hero Title */}
          <div
            style={{
              opacity: titleIn,
              transform: `translateY(${lerp(20, 0, titleIn).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 28,
                fontWeight: 700,
                color: PAPER.accent,
                letterSpacing: '0.06em',
              }}
            >
              离散数学 · 特殊图三大必考判别
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SERIF,
                fontSize: 66,
                fontWeight: 700,
                color: PAPER.ink,
                lineHeight: 1.14,
              }}
            >
              一秒切开三张图
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={470} frame={frame} startF={22} durF={20} />
            </div>
            <div
              style={{
                marginTop: 16,
                fontFamily: FONT_SANS,
                fontSize: 28,
                color: PAPER.muted,
                fontWeight: 500,
              }}
            >
              欧拉图 · 哈密顿图 · 平面图（绝不再混）
            </div>
          </div>

          {/* 3-Column Triptych Comparison */}
          {frame >= 70 && (
            <div style={{ marginTop: 48 }}>
              <ThreeGraphsTriptych
                frame={frame}
                eulerF={75}
                hamiltonF={170}
                planarF={291}
              />
            </div>
          )}

          {/* Exam Takeaway Anchor */}
          {frame >= 398 && (
            <div
              style={{
                marginTop: 48,
                padding: '26px 32px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                border: `2px solid ${PAPER.accent}`,
                opacity: bannerIn,
                transform: `translateY(${lerp(20, 0, bannerIn).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 23,
                  fontWeight: 700,
                  color: PAPER.accent,
                }}
              >
                全章最稳拿分规律
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: FONT_SERIF,
                  fontSize: 38,
                  fontWeight: 700,
                  color: PAPER.ink,
                  lineHeight: 1.38,
                }}
              >
                全是
                <span style={{ position: 'relative', display: 'inline-block', margin: '0 8px' }}>
                  <HighlightSweep
                    frame={frame}
                    startF={452}
                    durF={18}
                    style={{ left: -4, right: -4, bottom: 2, height: 20, zIndex: 0 }}
                  />
                  <span style={{ position: 'relative', zIndex: 1, color: PAPER.accent }}>
                    一看就判 · 反证就得分
                  </span>
                </span>
                的固定模板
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
 * SCENE 02 — EULER & SEMI-EULER (Obsidian Lab, local 0..1170f)
 * Phase 1 (0..648): Count odd-degree vertices (0 / 2 / >=4)
 * Phase 2 (648..1170): Seven Bridges (4 odd -> X) vs +1 Edge (2 odd -> ✓)
 * ============================================================================ */
export const Scene02Euler: React.FC<Ep07SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 0, y: 18, rx: 3.0, ry: -1.6, rz: 0 },
    { f: 150, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.5, rz: 0 },
    { f: 645, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.5, rz: 0 },
    { f: 935, scale: 1.03, x: 0, y: -8, rx: 2.2, ry: -0.5, rz: 0 },
    { f: 1170, scale: 0.96, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const p1Out = easeInOutCubic(prog(frame, 634, 18));
  const p1Op = 1 - p1Out;
  const p2In = easeOutQuart(prog(frame, 650, 18));

  const rules = [
    {
      cntTex: '0',
      unit: '个奇度点',
      iffTex: '\\Longleftrightarrow',
      name: '欧拉图',
      desc: '一笔画走遍所有边，还能回到起点',
      enterF: 247,
      kind: 'gold' as const,
    },
    {
      cntTex: '2',
      unit: '个奇度点',
      iffTex: '\\Longleftrightarrow',
      name: '半欧拉图',
      desc: '能一笔画完，必从一奇点出发、停在另一奇点',
      enterF: 370,
      kind: 'ink' as const,
    },
    {
      cntTex: '4, 6, \\dots',
      unit: '奇度点',
      iffTex: '\\Longrightarrow',
      name: '一律不是！',
      desc: '既不是欧拉图，也不是半欧拉图',
      enterF: 572,
      kind: 'accent' as const,
    },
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
        {/* Phase 1: Pure Odd-Degree Count Rule */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 142,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
              判别 01 · 欧拉图与半欧拉图
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: LAB.ink }}>
              只数奇度点！
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={380} frame={frame} startF={22} durF={20} color={LAB.accent} />
            </div>

            {frame >= 124 && (
              <div
                style={{
                  marginTop: 26,
                  fontFamily: FONT_SANS,
                  fontSize: 28,
                  color: LAB.muted,
                  fontWeight: 500,
                  opacity: easeOutCubic(prog(frame, 128, 16)),
                }}
              >
                前提：<span style={{ color: LAB.ink, fontWeight: 700 }}>连通无向图</span> · 只数度数为奇数的点有几个
              </div>
            )}

            <div style={{ marginTop: 46, display: 'flex', flexDirection: 'column', gap: 28 }}>
              {rules.map((r) => {
                const t = easeOutQuart(prog(frame, r.enterF, 18));
                if (t <= 0.01) return null;
                const isAcc = r.kind === 'accent';
                const isGold = r.kind === 'gold';
                const borderColor = isAcc
                  ? 'rgba(229, 75, 48, 0.65)'
                  : isGold
                  ? 'rgba(215, 179, 108, 0.65)'
                  : LAB.ruleStrong;
                const bg = isAcc
                  ? 'rgba(229, 75, 48, 0.12)'
                  : isGold
                  ? 'rgba(215, 179, 108, 0.10)'
                  : 'rgba(243, 239, 231, 0.04)';
                const hlColor = isAcc ? LAB.accent : isGold ? LAB.gold : LAB.ink;

                return (
                  <div
                    key={r.name}
                    style={{
                      padding: '28px 30px',
                      borderRadius: 14,
                      backgroundColor: bg,
                      border: `1.8px solid ${borderColor}`,
                      opacity: t,
                      transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                        <Tex math={r.cntTex} size={50} color={hlColor} />
                        <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: LAB.muted }}>
                          {r.unit}
                        </span>
                        <Tex math={r.iffTex} size={36} color={LAB.muted} />
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: hlColor }}>
                          {r.name}
                        </span>
                      </div>
                      {isAcc ? (
                        <HandCross size={40} frame={frame} startF={r.enterF + 14} durF={12} color={LAB.accent} />
                      ) : (
                        <HandCheck size={42} frame={frame} startF={r.enterF + 14} durF={12} color={hlColor} />
                      )}
                    </div>
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                      {r.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase 2: Königsberg 7-Bridge vs +1 Edge Comparison */}
        {frame >= 646 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 132,
              opacity: p2In,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: LAB.accent }}>
              一眼秒判演示 · 圈内数字 = 顶点度数
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: LAB.ink }}>
              七桥问题 vs 加 1 条边
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={480} frame={frame} startF={662} durF={18} color={LAB.accent} />
            </div>

            <div style={{ marginTop: 38 }}>
              <SevenBridgesCompare
                frame={frame}
                leftEnterF={654}
                oddRingF={824}
                rightEnterF={936}
                degFlipF={986}
                verdictRightF={1096}
              />
            </div>

            {frame >= 980 && (
              <div
                style={{
                  marginTop: 30,
                  padding: '20px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(215, 179, 108, 0.10)',
                  border: `1.5px solid rgba(215, 179, 108, 0.48)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutCubic(prog(frame, 986, 16)),
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: LAB.ink }}>
                  加边 <Tex math="(A, D)" size={28} color={LAB.accent} /> 后：<Tex math="d(A), d(D)" size={28} color={LAB.gold} /> 从 <Tex math="3 \to 4" size={28} color={LAB.gold} />
                </span>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: LAB.gold }}>
                  只剩 2 个奇点 ✓
                </span>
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
 * SCENE 03 — HAMILTONIAN GRAPH (Warm Paper, local 0..1520f)
 * Phase 1 (0..804): Prove NOT -> Vertex Deletion p(G-V1) > k + Bow-Tie split
 * Phase 2 (804..1520): Prove YES -> Ore d(u)+d(v)>=n + C5 Trap Warning
 * ============================================================================ */
export const Scene03Hamilton: React.FC<Ep07SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.5, ry: -1.4, rz: 0 },
    { f: 180, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.4, rz: 0 },
    { f: 800, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.5, rz: 0 },
    { f: 1200, scale: 1.03, x: 0, y: -8, rx: 2.2, ry: -0.4, rz: 0 },
    { f: 1520, scale: 1.1, x: 0, y: -16, rx: 3.0, ry: 0, rz: 0 },
  ];

  const p1Out = easeInOutCubic(prog(frame, 792, 16));
  const p1Op = 1 - p1Out;
  const p2In = easeOutQuart(prog(frame, 808, 16));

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
        {/* Phase 1: Necessary Condition (Prove NOT) + Bow-Tie Split */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 126,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -22).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
              判别 02 · 哈密顿图（证不是 vs 证是，绝别用反）
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: PAPER.ink }}>
              证「不是」→ 删点裂块法
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={550} frame={frame} startF={24} durF={20} />
            </div>

            {/* Necessary Condition Formula Box */}
            {frame >= 176 && (
              <div
                style={{
                  marginTop: 32,
                  padding: '24px 28px',
                  borderRadius: 14,
                  backgroundColor: PAPER.card,
                  border: `2px solid ${PAPER.accent}`,
                  opacity: easeOutQuart(prog(frame, 180, 18)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                    必要条件 · 只要删点裂块过多就判死刑
                  </span>
                  <Tex math="|V_1| = k" size={25} color={PAPER.muted} />
                </div>
                <div style={{ marginTop: 16, textAlign: 'center' }}>
                  <Tex
                    math="p(G - V_1) > k \implies \text{绝不是哈密顿图}"
                    size={42}
                    color={PAPER.ink}
                  />
                </div>
                {frame >= 455 && (
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 14,
                      borderTop: `1px solid ${PAPER.rule}`,
                      fontFamily: FONT_SANS,
                      fontSize: 25,
                      color: PAPER.muted,
                      opacity: easeOutCubic(prog(frame, 463, 16)),
                    }}
                  >
                    人话直觉：<Tex math="p(G-V_1)" size={25} color={PAPER.accent} /> 是删点后的连通块数；大圆圈剪 <Tex math="k" size={25} color={PAPER.ink} /> 刀最多断成 <Tex math="k" size={25} color={PAPER.ink} /> 段！
                  </div>
                )}
              </div>
            )}

            {/* Bow-Tie 5-Vertex Visual Demonstration */}
            {frame >= 590 && (
              <div style={{ marginTop: 30 }}>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 25,
                    fontWeight: 700,
                    color: PAPER.muted,
                    marginBottom: 14,
                    opacity: easeOutCubic(prog(frame, 595, 14)),
                  }}
                >
                  最简反例 · 5 点领结图：
                </div>
                <BowTieSplitDiagram
                  frame={frame}
                  enterF={595}
                  deleteF={628}
                  splitF={681}
                />
              </div>
            )}

            {/* Final verdict strip */}
            {frame >= 716 && (
              <div
                style={{
                  marginTop: 16,
                  padding: '18px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(217, 68, 41, 0.10)',
                  border: `1.8px solid ${PAPER.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 720, 14)),
                }}
              >
                <Tex math="p(G - \{c\}) = 2 > 1 = |V_1|" size={36} color={PAPER.accent} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                    不是哈密顿图
                  </span>
                  <HandCross size={34} frame={frame} startF={764} durF={10} color={PAPER.accent} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Ore Sufficient Condition (Prove YES) + C5 Trap Warning */}
        {frame >= 804 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 128,
              opacity: p2In,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
              判别 02 · 哈密顿图（充分条件）
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: PAPER.ink }}>
              证「是」→ 度数和法（Ore）
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={590} frame={frame} startF={822} durF={20} />
            </div>

            {/* Ore Sufficient Condition Card */}
            <div
              style={{
                marginTop: 34,
                padding: '28px 30px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                border: `1.8px solid ${PAPER.ruleStrong}`,
                opacity: easeOutQuart(prog(frame, 830, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.muted }}>
                简单图 <Tex math="n \ge 3" size={28} color={PAPER.ink} />，对<span style={{ color: PAPER.ink, fontWeight: 700 }}>任意不相邻两点</span> <Tex math="u, v" size={28} color={PAPER.ink} />：
              </div>
              <div
                style={{
                  marginTop: 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Tex math="d(u) + d(v) \ge n \implies \text{必是哈密顿图}" size={42} color={PAPER.ink} />
                <HandCheck size={42} frame={frame} startF={1106} durF={12} color={PAPER.accent} />
              </div>
            </div>

            {/* Vermilion Anti-Trap Warning + C5 Pentagon Counterexample */}
            {frame >= 1155 && (
              <div
                style={{
                  marginTop: 36,
                  padding: '26px 28px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  borderLeft: `6px solid ${PAPER.accent}`,
                  borderTop: `1.5px solid rgba(217, 68, 41, 0.35)`,
                  borderRight: `1.5px solid rgba(217, 68, 41, 0.35)`,
                  borderBottom: `1.5px solid rgba(217, 68, 41, 0.35)`,
                  opacity: easeOutQuart(prog(frame, 1159, 18)),
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                  ⚠ 高频扣分大坑 · 充分条件绝不能反着用！
                </div>
                <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 35, fontWeight: 700, color: PAPER.ink }}>
                  不满足度数和，不能说明它不是！
                </div>

                {frame >= 1260 && (
                  <div
                    style={{
                      marginTop: 22,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 28,
                    }}
                  >
                    <PentagonC5Diagram
                      frame={frame}
                      enterF={1266}
                      sumFailF={1345}
                      cycleTraceF={1424}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: PAPER.ink }}>
                        五边形圈 <Tex math="C_5" size={32} color={PAPER.accent} />（<Tex math="n=5" size={26} color={PAPER.muted} />，每点度 <Tex math="2" size={26} color={PAPER.ink} />）
                      </div>
                      {frame >= 1340 && (
                        <div style={{ opacity: easeOutCubic(prog(frame, 1345, 14)) }}>
                          <Tex math="d(u) + d(v) = 2 + 2 = 4 < 5" size={34} color={PAPER.muted} />
                          <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                            不满足 Ore 充分条件
                          </div>
                        </div>
                      )}
                      {frame >= 1420 && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            opacity: easeOutCubic(prog(frame, 1424, 14)),
                          }}
                        >
                          <span style={{ fontFamily: FONT_SERIF, fontSize: 31, fontWeight: 700, color: PAPER.accent }}>
                            但它自己就是哈密顿圈！
                          </span>
                          <HandCheck size={36} frame={frame} startF={1440} durF={12} color={PAPER.accent} />
                        </div>
                      )}
                    </div>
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
