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
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { KruskalGraph, MiniTreeVsCycle } from './TreePrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep06SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK (Warm Paper, local 0..510f)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep06SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 0, y: 18, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 140, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 340, scale: 1.03, x: 0, y: -12, rx: 2.2, ry: -0.5, rz: 0 },
    { f: 510, scale: 1.12, x: 0, y: -18, rx: 3.0, ry: 0, rz: 0 },
  ];

  const titleIn = easeOutQuart(prog(frame, 6, 18));
  const formulaIn = easeOutQuart(prog(frame, 265, 18));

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
            top: 132,
          }}
        >
          {/* Main Hero Title */}
          <div
            style={{
              opacity: titleIn,
              transform: `translateY(${lerp(20, 0, titleIn).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.06em' }}>
              离散数学 · 稳拿满分的送分大题
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SERIF,
                fontSize: 70,
                fontWeight: 700,
                color: PAPER.ink,
                lineHeight: 1.14,
              }}
            >
              无向树三道必考题
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={540} frame={frame} startF={24} durF={22} />
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_SANS,
                fontSize: 28,
                color: PAPER.muted,
                fontWeight: 500,
              }}
            >
              树叶方程 · Kruskal 最小生成树 · Huffman 编码
            </div>
          </div>

          {/* Intuition Diagram: Tree vs Cycle */}
          {frame >= 104 && (
            <div style={{ marginTop: 46 }}>
              <MiniTreeVsCycle frame={frame} treeEnterF={110} cycleEnterF={186} />
            </div>
          )}

          {/* Golden Equation Anchor: m = n - 1 */}
          {frame >= 260 && (
            <div
              style={{
                marginTop: 52,
                padding: '30px 36px',
                borderRadius: 16,
                backgroundColor: PAPER.card,
                border: `2px solid ${PAPER.accent}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: formulaIn,
                transform: `translateY(${lerp(20, 0, formulaIn).toFixed(1)}px)`,
              }}
            >
              <div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                  全章黄金等式
                </div>
                <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, fontWeight: 600 }}>
                  边数永远比点数少 1
                </div>
              </div>
              <div style={{ position: 'relative', padding: '4px 12px' }}>
                <HighlightSweep
                  frame={frame}
                  startF={312}
                  durF={20}
                  style={{ left: -6, right: -6, bottom: 2, height: 30, zIndex: 0 }}
                />
                <span style={{ position: 'relative', zIndex: 1 }}>
                  <Tex math="m = n - 1" size={64} color={PAPER.ink} />
                </span>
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
 * SCENE 02 — TREE LEAF EQUATION (Obsidian Lab, local 0..1340f)
 * ============================================================================ */
export const Scene02TreeEq: React.FC<Ep06SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.08, x: 0, y: 20, rx: 3.2, ry: -1.8, rz: 0 },
    { f: 140, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 455, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 770, scale: 1.03, x: 0, y: -10, rx: 2.4, ry: -0.6, rz: 0 },
    { f: 1180, scale: 1.04, x: 0, y: -14, rx: 2.2, ry: 0, rz: 0 },
    { f: 1340, scale: 0.96, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 1: Formula Derivation (0..458)
  const p1Out = easeInOutCubic(prog(frame, 440, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: Worked Example 1 (460..1340)
  const p2In = easeOutQuart(prog(frame, 462, 18));

  const degCards = [
    { deg: '4', cnt: '3', label: '4 度点', enterF: 495, accent: false },
    { deg: '3', cnt: '2', label: '3 度点', enterF: 540, accent: false },
    { deg: '2', cnt: '2', label: '2 度点', enterF: 580, accent: false },
    { deg: '1', cnt: 'x', label: '树叶', enterF: 622, accent: true },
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
        {/* Phase 1: Handshaking + m = n - 1 -> Universal Leaf Equation */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 148,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
              题型 01 · 30 秒秒杀
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: LAB.ink }}>
              万能树叶方程
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={390} frame={frame} startF={24} durF={20} color={LAB.accent} />
            </div>

            {/* Two Ingredient Formulas */}
            {frame >= 138 && (
              <div
                style={{
                  marginTop: 52,
                  display: 'flex',
                  gap: 28,
                  opacity: easeOutQuart(prog(frame, 142, 18)),
                }}
              >
                <div
                  style={{
                    flex: 1,
                    padding: '24px 28px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(243, 239, 231, 0.04)',
                    border: `1px solid ${LAB.ruleStrong}`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted, fontWeight: 600 }}>
                    图论握手定理
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <Tex math="\sum d(v_i) = 2m" size={44} color={LAB.ink} />
                  </div>
                </div>

                <div
                  style={{
                    flex: 1,
                    padding: '24px 28px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(229, 75, 48, 0.09)',
                    border: `1.5px solid ${LAB.accent}`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.accent, fontWeight: 600 }}>
                    无向树核心关系
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <Tex math="m = n - 1" size={44} color={LAB.ink} />
                  </div>
                </div>
              </div>
            )}

            {/* Combined Golden Leaf Equation */}
            {frame >= 240 && (
              <div
                style={{
                  marginTop: 56,
                  padding: '38px 32px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(229, 75, 48, 0.11)',
                  border: `2px solid ${LAB.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: easeOutQuart(prog(frame, 244, 18)),
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent, letterSpacing: '0.08em' }}>
                  代入即得 · 树叶万能方程
                </div>
                <div style={{ marginTop: 20 }}>
                  <Tex math="2(n - 1) = \sum_{i=1}^{n} d(v_i)" size={60} color={LAB.ink} />
                </div>
              </div>
            )}

            {/* Plain-language Leaf reminder */}
            {frame >= 364 && (
              <div
                style={{
                  marginTop: 48,
                  padding: '22px 28px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(215, 179, 108, 0.10)',
                  border: `1.5px solid ${LAB.gold}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 368, 16)),
                }}
              >
                <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.gold }}>
                  人话牢记：树叶就是度数为 1 的端点
                </span>
                <Tex math="d(v) = 1" size={38} color={LAB.gold} />
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Example 1 Step-by-Step Solution */}
        {frame >= 458 && (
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
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: LAB.ink }}>
                例 1 · 求树叶数 <Tex math="x" size={44} color={LAB.accent} /> 与总点数 <Tex math="n" size={44} color={LAB.gold} />
              </span>
              <Tex math="2(n-1)=\sum d(v)" size={28} color={LAB.muted} />
            </div>

            {/* 4 Degree Bucket Cards */}
            <div
              style={{
                marginTop: 32,
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 18,
              }}
            >
              {degCards.map((c) => {
                const pop = anticipatePop(frame, c.enterF, 14, {
                  dipScale: 0.93,
                  overshootScale: 1.07,
                });
                return (
                  <div
                    key={c.label}
                    style={{
                      padding: '20px 14px',
                      borderRadius: 12,
                      backgroundColor: c.accent ? 'rgba(229, 75, 48, 0.14)' : 'rgba(243, 239, 231, 0.05)',
                      border: c.accent ? `2px solid ${LAB.accent}` : `1px solid ${LAB.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 10,
                      opacity: pop.opacity,
                      transform: `scale(${pop.scale.toFixed(4)})`,
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: c.accent ? LAB.accent : LAB.muted }}>
                      {c.label}
                    </div>
                    <Tex
                      math={`${c.cnt}\\text{ 个}`}
                      size={40}
                      color={c.accent ? LAB.accent : LAB.ink}
                    />
                    <Tex
                      math={`d = ${c.deg}`}
                      size={24}
                      color={c.accent ? LAB.gold : LAB.muted}
                    />
                  </div>
                );
              })}
            </div>

            {/* Step-by-step algebraic derivation */}
            <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 30 }}>
              {/* Step 1: Total vertices n */}
              {frame >= 764 && (
                <div
                  style={{
                    paddingBottom: 24,
                    borderBottom: `1px solid ${LAB.rule}`,
                    opacity: easeOutQuart(prog(frame, 767, 16)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.gold, fontWeight: 600 }}>
                    第 1 步 · 先写总点数 <Tex math="n" size={26} color={LAB.gold} />
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <Tex math="n = 3 + 2 + 2 + x = 7 + x" size={44} color={LAB.ink} />
                  </div>
                </div>
              )}

              {/* Step 2: Substitute into 2(n-1) = sum d(v) */}
              {frame >= 908 && (
                <div
                  style={{
                    paddingBottom: 24,
                    borderBottom: `1px solid ${LAB.rule}`,
                    opacity: easeOutQuart(prog(frame, 912, 16)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.accent, fontWeight: 600 }}>
                    第 2 步 · 代入 <Tex math="2(n - 1) = \sum d(v)" size={26} color={LAB.accent} />
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <Tex math="2(6 + x) = 3\times 4 + 2\times 3 + 2\times 2 + 1\cdot x" size={38} color={LAB.muted} />
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <Tex math="2(6 + x) = 12 + 6 + 4 + x" size={44} color={LAB.ink} />
                  </div>
                </div>
              )}

              {/* Step 3: Expand and simplify */}
              {frame >= 1068 && (
                <div
                  style={{
                    paddingBottom: 24,
                    borderBottom: `1px solid ${LAB.rule}`,
                    opacity: easeOutQuart(prog(frame, 1072, 16)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted, fontWeight: 600 }}>
                    第 3 步 · 展开移项
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <Tex math="12 + 2x = 22 + x" size={48} color={LAB.ink} />
                  </div>
                </div>
              )}

              {/* Step 4: Final Answer */}
              {frame >= 1192 && (
                <div
                  style={{
                    marginTop: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 1196, 16)),
                  }}
                >
                  <div style={{ position: 'relative', padding: '12px 24px' }}>
                    <Tex math="x = 10\text{ 片树叶}" size={48} color={LAB.accent} />
                    <HandOval
                      width={378}
                      height={92}
                      frame={frame}
                      startF={1210}
                      durF={18}
                      color={LAB.accent}
                      strokeWidth={4.2}
                      style={{ position: 'absolute', left: -8, top: -6 }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Tex math="n = 7 + 10 = 17" size={46} color={LAB.gold} />
                    <HandCheck size={46} frame={frame} startF={1276} durF={12} color={LAB.accent} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — KRUSKAL MST (Warm Paper, local 0..1060f)
 * ============================================================================ */
export const Scene03Kruskal: React.FC<Ep06SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 200, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 410, scale: 1.01, x: 0, y: 4, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 650, scale: 1.04, x: 6, y: -4, rx: 2.2, ry: 0.8, rz: 0 },
    { f: 860, scale: 1.01, x: 0, y: -8, rx: 1.8, ry: 0, rz: 0 },
    { f: 1060, scale: 1.12, x: 0, y: -12, rx: 2.8, ry: 0, rz: 0 },
  ];

  // Phase 1: 3-Rule Intro (0..402)
  const p1Out = easeInOutCubic(prog(frame, 384, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: 5-node 7-edge Graph Animation (402..1060)
  const p2In = easeOutQuart(prog(frame, 404, 18));

  const timing = {
    e1F: 500,
    e2F: 528,
    e3WarnF: 562,
    e3CrossF: 680,
    e4F: 742,
    e5F: 786,
    doneF: 840,
  };

  const edgeQueue = [
    { id: 'e1', w: 1, pair: '(v_1,v_2)', status: frame >= timing.e1F ? 'chosen' : 'idle' },
    { id: 'e2', w: 2, pair: '(v_2,v_3)', status: frame >= timing.e2F ? 'chosen' : 'idle' },
    {
      id: 'e3',
      w: 3,
      pair: '(v_1,v_3)',
      status: frame >= timing.e3CrossF ? 'skipped' : frame >= timing.e3WarnF ? 'warn' : 'idle',
    },
    { id: 'e4', w: 4, pair: '(v_3,v_4)', status: frame >= timing.e4F ? 'chosen' : 'idle' },
    { id: 'e5', w: 5, pair: '(v_2,v_5)', status: frame >= timing.e5F ? 'chosen' : 'idle' },
    { id: 'e6', w: 6, pair: '(v_4,v_5)', status: frame >= timing.doneF ? 'dim' : 'idle' },
    { id: 'e7', w: 7, pair: '(v_1,v_4)', status: frame >= timing.doneF ? 'dim' : 'idle' },
  ] as const;

  const chosenCount =
    (frame >= timing.e1F ? 1 : 0) +
    (frame >= timing.e2F ? 1 : 0) +
    (frame >= timing.e4F ? 1 : 0) +
    (frame >= timing.e5F ? 1 : 0);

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
        {/* Phase 1: Three-sentence Plain Rule */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 175,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
              题型 02 · 避圈贪心法
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: PAPER.ink }}>
              Kruskal 最小生成树
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={540} frame={frame} startF={24} durF={22} />
            </div>

            <div style={{ marginTop: 64, display: 'flex', flexDirection: 'column', gap: 38 }}>
              {[
                { num: '01', title: <>按造价从小到大排队</>, desc: <>把所有边按权值升序排成一列，专挑最便宜的边下手</>, f: 120 },
                { num: '02', title: <>只要会成圈，立刻划掉跳过</>, desc: <>新连的边如果和已选边围成闭合圈，果断打叉不要</>, f: 222 },
                { num: '03', title: <>连满 <Tex math="n - 1" size={40} color={PAPER.accent} /> 条边马上收工</>, desc: <>剩下的高价边一眼都不用看，直接相加得最小树权</>, f: 326 },
              ].map((st) => {
                const t = easeOutQuart(prog(frame, st.f, 16));
                return (
                  <div
                    key={st.num}
                    style={{
                      display: 'flex',
                      gap: 26,
                      paddingBottom: 28,
                      borderBottom: `1px solid ${PAPER.rule}`,
                      opacity: t,
                      transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                    }}
                  >
                    <div style={{ fontFamily: FONT_MONO, fontSize: 42, fontWeight: 700, color: PAPER.accent, width: 60 }}>
                      {st.num}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                        {st.title}
                      </div>
                      <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted }}>
                        {st.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase 2: 5-Node 7-Edge Kruskal Walkthrough */}
        {frame >= 400 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 118,
              opacity: p2In,
              transform: `translateY(${lerp(16, 0, p2In).toFixed(1)}px)`,
            }}
          >
            {/* Header line */}
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                例 2 · 5 点 7 边带权图
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
                已选 {chosenCount} / 4 条边（<Tex math="n - 1 = 4" size={26} color={PAPER.accent} />）
              </span>
            </div>

            {/* Sorted Edge Queue Strip (1..7) */}
            <div
              style={{
                marginTop: 22,
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                gap: 10,
              }}
            >
              {edgeQueue.map((item) => {
                const isChosen = item.status === 'chosen';
                const isSkipped = item.status === 'skipped';
                const isWarn = item.status === 'warn';
                const isDim = item.status === 'dim';
                return (
                  <div
                    key={item.id}
                    style={{
                      position: 'relative',
                      padding: '12px 6px',
                      borderRadius: 10,
                      backgroundColor: isChosen
                        ? 'rgba(217, 68, 41, 0.14)'
                        : isWarn
                        ? '#FCEAE5'
                        : PAPER.card,
                      border: isChosen || isWarn
                        ? `2px solid ${PAPER.accent}`
                        : `1px solid ${PAPER.ruleStrong}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      opacity: isDim ? 0.36 : isSkipped ? 0.56 : 1,
                    }}
                  >
                    <Tex math={String(item.w)} size={34} color={isChosen || isWarn ? PAPER.accent : PAPER.ink} />
                    <Tex math={item.pair} size={18} color={PAPER.muted} />
                    {isSkipped && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <HandCross size={46} frame={frame} startF={timing.e3CrossF} durF={12} color={PAPER.accent} strokeWidth={4.5} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Planar 5-Node 7-Edge Weighted Graph */}
            <div style={{ marginTop: 24 }}>
              <KruskalGraph frame={frame} enterStartF={408} timing={timing} />
            </div>

            {/* Live Action Status / Final Total Weight Banner */}
            <div
              style={{
                marginTop: 18,
                padding: '22px 30px',
                borderRadius: 14,
                backgroundColor: frame >= timing.doneF ? 'rgba(217, 68, 41, 0.09)' : PAPER.card,
                border: frame >= timing.doneF ? `2px solid ${PAPER.accent}` : `1.5px solid ${PAPER.ruleStrong}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 88,
              }}
            >
              {frame < timing.e3WarnF && (
                <>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.muted }}>
                    按升序先连最便宜的边
                  </span>
                  <Tex
                    math={frame >= timing.e2F ? '(v_1,v_2):1,\\quad (v_2,v_3):2' : frame >= timing.e1F ? '(v_1,v_2):1' : '1 < 2 < 3 < 4 < 5 < 6 < 7'}
                    size={34}
                    color={PAPER.accent}
                  />
                </>
              )}

              {frame >= timing.e3WarnF && frame < timing.e4F && (
                <>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                    边 3 连出三角形闭合圈！
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Tex math="v_1 - v_2 - v_3 - v_1" size={32} color={PAPER.accent} />
                    <HandCross size={34} frame={frame} startF={timing.e3CrossF} durF={10} color={PAPER.accent} />
                  </div>
                </>
              )}

              {frame >= timing.e4F && frame < timing.doneF && (
                <>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.ink }}>
                    均不成圈，直接收入生成树
                  </span>
                  <Tex
                    math={frame >= timing.e5F ? '(v_3,v_4):4,\\quad (v_2,v_5):5' : '(v_3,v_4):4'}
                    size={34}
                    color={PAPER.accent}
                  />
                </>
              )}

              {frame >= timing.doneF && (
                <>
                  <div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.accent, whiteSpace: 'nowrap' }}>
                      凑满 4 条边收工！
                    </div>
                    <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, fontWeight: 600 }}>
                      边 6、边 7 不用看
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Tex math="W(T) = 1+2+4+5 = 12" size={38} color={PAPER.ink} />
                    <HandCheck size={40} frame={frame} startF={965} durF={12} color={PAPER.accent} />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
