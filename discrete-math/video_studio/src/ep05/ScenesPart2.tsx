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
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { DijkstraGraph5, DijkstraTable, DijkstraTiming } from './GraphPrimitives';
import { Ep05SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — TOOL 3: DIJKSTRA SINGLE-SOURCE SHORTEST PATH (Obsidian Lab, 0..1970f)
 * ============================================================================ */
export const Scene04Dijkstra: React.FC<Ep05SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 0, y: 18, rx: 3.0, ry: -1.6, rz: 0 },
    { f: 180, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 520, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 1180, scale: 1.01, x: 0, y: -4, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 1750, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
    { f: 1970, scale: 0.96, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 1: P/T Definition + 1-Sentence Rule (0..505)
  const p1Out = easeInOutCubic(prog(frame, 487, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: 5-Node Graph + Iterative P/T Table (506..1970)
  const p2In = easeOutQuart(prog(frame, 508, 18));

  const timing: DijkstraTiming = {
    lock1F: 608,
    lock2F: 728,
    relax3F: 840,
    lock3F: 1028,
    relax4F: 1140,
    lock4F: 1333,
    relax5F: 1480,
    lock5F: 1624,
    pathF: 1757,
  };

  const getStepBanner = () => {
    if (frame < timing.lock1F) {
      return {
        tag: '例 3 · 5 点带权无向图',
        tex: '\\text{求 } v_1 \\to v_5 \\text{ 最短路}',
        color: LAB.gold,
      };
    }
    if (frame < timing.lock2F) {
      return {
        tag: '第 1 轮 · 锁起点 v₁ = 0',
        tex: 'v_2 = 2,\\quad v_3 = 6',
        color: LAB.accent,
      };
    }
    if (frame < timing.relax3F) {
      return {
        tag: '第 2 轮 · 锁最小 T 点',
        tex: 'v_2 = 2 \\;(\\text{锁成 } P)',
        color: LAB.accent,
      };
    }
    if (frame < timing.lock3F) {
      return {
        tag: '绕路更短！刷新 v₃',
        tex: '2 + 3 = 5 < 6 \\implies v_3: 6 \\to 5',
        color: LAB.gold,
      };
    }
    if (frame < timing.relax4F) {
      return {
        tag: '第 3 轮 · 锁最小 T 点',
        tex: 'v_3 = 5 \\;(\\text{锁成 } P)',
        color: LAB.accent,
      };
    }
    if (frame < timing.lock4F) {
      return {
        tag: '绕路更短！刷新 v₄',
        tex: '5 + 1 = 6 < 9 \\implies v_4: 9 \\to 6',
        color: LAB.gold,
      };
    }
    if (frame < timing.relax5F) {
      return {
        tag: '第 4 轮 · 锁最小 T 点',
        tex: 'v_4 = 6 \\;(\\text{锁成 } P)',
        color: LAB.accent,
      };
    }
    if (frame < timing.lock5F) {
      return {
        tag: '绕路更短！刷新 v₅',
        tex: '6 + 2 = 8 < 10 \\implies v_5: 10 \\to 8',
        color: LAB.gold,
      };
    }
    return {
      tag: '全部锁定 · 回溯最短路',
      tex: 'v_1 \\to v_2 \\to v_3 \\to v_4 \\to v_5,\\quad \\text{总长} = 8',
      color: LAB.accent,
    };
  };

  const banner = getStepBanner();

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
        {/* Phase 1: Zero-Barrier P/T Rule Intro */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 158,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
              工具 03 · 单源最短路
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: LAB.ink }}>
              Dijkstra 逐步松弛法
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={540} frame={frame} startF={24} durF={20} color={LAB.accent} />
            </div>

            {/* P and T symbol translations */}
            <div style={{ marginTop: 52, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
              <div
                style={{
                  padding: '28px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(229, 75, 48, 0.12)',
                  border: `2px solid ${LAB.accent}`,
                  opacity: easeOutQuart(prog(frame, 129, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <Tex math="P" size={46} color={LAB.accent} />
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.accent }}>
                    永久标号
                  </span>
                </div>
                <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 26, color: LAB.ink, lineHeight: 1.5 }}>
                  已经锁死的最终最短距离，后面绝不再改。
                </div>
              </div>

              <div
                style={{
                  padding: '28px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(215, 179, 108, 0.10)',
                  border: `2px solid ${LAB.gold}`,
                  opacity: easeOutQuart(prog(frame, 203, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <Tex math="T" size={46} color={LAB.gold} />
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.gold }}>
                    临时标号
                  </span>
                </div>
                <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 26, color: LAB.ink, lineHeight: 1.5 }}>
                  当前找到的暂定距离，绕路更短就立刻改写。
                </div>
              </div>
            </div>

            {/* 3-Step Loop Strip */}
            {frame >= 289 && (
              <div
                style={{
                  marginTop: 50,
                  padding: '28px 30px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1.5px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 22,
                  opacity: easeOutQuart(prog(frame, 292, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.muted }}>
                  每轮只做这 3 个机械动作：
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: LAB.accent }}>
                    ① 锁最小 T 点
                  </div>
                  <Tex math="\longrightarrow" size={32} color={LAB.muted} />
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: LAB.ink }}>
                    ② 刷新邻居
                  </div>
                  <Tex math="\longrightarrow" size={32} color={LAB.muted} />
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: LAB.gold }}>
                    ③ 更短就改写
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: 5-Node Planar Graph + Live Relaxation Table */}
        {frame >= 505 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 96,
              opacity: p2In,
              transform: `translateY(${lerp(16, 0, p2In).toFixed(1)}px)`,
            }}
          >
            {/* Top Live Action Bar */}
            <div
              style={{
                padding: '16px 24px',
                borderRadius: 14,
                backgroundColor: 'rgba(243, 239, 231, 0.04)',
                border: `1.5px solid ${LAB.ruleStrong}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: banner.color, whiteSpace: 'nowrap' }}>
                {banner.tag}
              </span>
              <Tex math={banner.tex} size={30} color={LAB.ink} />
            </div>

            {/* Planar 5-Node Graph */}
            <div style={{ marginTop: 18 }}>
              <DijkstraGraph5 frame={frame} enterStartF={514} timing={timing} />
            </div>

            {/* Progressive P/T Label Table */}
            <div style={{ marginTop: 16 }}>
              <DijkstraTable frame={frame} timing={timing} />
            </div>

            {/* Final Shortest Path Callout */}
            {frame >= timing.pathF && (
              <div
                style={{
                  marginTop: 22,
                  padding: '20px 28px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(229, 75, 48, 0.14)',
                  border: `2px solid ${LAB.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, timing.pathF, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
                    最短路径
                  </span>
                  <Tex math="v_1 \to v_2 \to v_3 \to v_4 \to v_5" size={34} color={LAB.ink} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Tex math="\text{总长} = 8" size={38} color={LAB.accent} />
                  <HandCheck size={36} frame={frame} startF={1908} durF={12} color={LAB.accent} />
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
 * SCENE 05 — PITFALLS: 3 个考场高频细节避坑 (Warm Paper, local 0..660f)
 * ============================================================================ */
export const Scene05Pitfall: React.FC<Ep05SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 320, scale: 1.01, x: 0, y: -4, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 660, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
  ];

  const pitfalls = [
    {
      num: '坑 01',
      title: '问“回路数”别把全矩阵加起来',
      wrong: '加全矩阵元素',
      right: (
        <>
          只加主对角线 <Tex math="\operatorname{tr}(A^l)" size={30} color={PAPER.accent} />
        </>
      ),
      enterF: 66,
    },
    {
      num: '坑 02',
      title: '普通矩阵乘法 vs 布尔逻辑加',
      wrong: '算通路用布尔加',
      right: (
        <>
          算通路用普通乘法 · 算可达矩阵才用 <Tex math="1+1=1" size={28} color={PAPER.accent} />
        </>
      ),
      enterF: 234,
    },
    {
      num: '坑 03',
      title: 'Dijkstra 适用前提与大题采分点',
      wrong: '负权边 / 只写答案',
      right: (
        <>
          要求 <Tex math="W(e) \ge 0" size={28} color={PAPER.accent} /> · 写全「标号表 + 路径 + 总长」
        </>
      ),
      enterF: 412,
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
            top: 150,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
            考前避坑 · 守住不丢分
          </div>
          <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 62, fontWeight: 700, color: PAPER.ink }}>
            3 个高频细节陷阱
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={475} frame={frame} startF={18} durF={18} />
          </div>

          <div style={{ marginTop: 54, display: 'flex', flexDirection: 'column', gap: 36 }}>
            {pitfalls.map((p) => {
              const t = easeOutQuart(prog(frame, p.enterF, 18));
              return (
                <div
                  key={p.num}
                  style={{
                    paddingBottom: 30,
                    borderBottom: `1.5px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                      {p.num}
                    </span>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                      {p.title}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      paddingLeft: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <HandCross size={28} frame={frame} startF={p.enterF + 14} durF={12} color={PAPER.crossRed} strokeWidth={4.5} />
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: 26,
                          color: PAPER.soft,
                          textDecoration: 'line-through',
                        }}
                      >
                        {p.wrong}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <HandCheck size={30} frame={frame} startF={p.enterF + 26} durF={12} color={PAPER.accent} strokeWidth={4.8} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
                        {p.right}
                      </span>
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
 * SCENE 06 — RECAP: 考场三步照抄清单 (Warm Paper, local 0..630f)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep05SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 300, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 630, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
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
      title: '算度数与点数',
      tex: '\\sum d(v) = 2m',
      desc: (
        <>
          套握手定理列方程，奇度顶点必偶数个，牢记 1 个自环算 <Tex math="2" size={27} color={PAPER.accent} /> 度
        </>
      ),
      enterF: 62,
    },
    {
      num: '02',
      title: '算通路与回路',
      tex: 'A^l,\\ \\operatorname{tr}(A^l)',
      desc: (
        <>
          算长为 <Tex math="l" size={26} color={PAPER.ink} /> 的通路总数加 <Tex math="A^l" size={26} color={PAPER.ink} /> 全矩阵；算回路总数只加主对角线
        </>
      ),
      enterF: 208,
    },
    {
      num: '03',
      title: '求单源最短路',
      tex: '\\text{Dijkstra}',
      desc: '每轮锁最小 T 点成 P → 刷新邻居（绕路更短改写）→ 倒推路径并标总长',
      enterF: 384,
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
            top: 178,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={16} durF={20} />
          </div>

          <div style={{ marginTop: 64, display: 'flex', flexDirection: 'column', gap: 46 }}>
            {steps.map((st) => {
              const t = easeOutQuart(prog(frame, st.enterF, 18));
              return (
                <div
                  key={st.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 26,
                    paddingBottom: 32,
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
                      width: 64,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                          {st.title}
                        </span>
                        <HandCheck size={34} frame={frame} startF={st.enterF + 12} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.tex} size={28} color={PAPER.accent} />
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
 * local 0..610f, FREEZE_LOCAL = 552 (last sub ends at 543 -> 58 frozen frames >= 40f)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep05SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 552;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 380, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒心算',
      body: (
        <>
          某无向图有 <Tex math="12" size={30} color={PAPER.accent} /> 条边，所有顶点度数都是{' '}
          <Tex math="3" size={30} color={PAPER.ink} />，求顶点数 <Tex math="n" size={30} color={PAPER.accent} />；能否存在恰有{' '}
          <Tex math="3" size={30} color={PAPER.ink} /> 个奇度顶点的无向图？
        </>
      ),
      enterF: 97,
    },
    {
      idx: '02',
      tag: '矩阵计算',
      body: (
        <div>
          <div>
            给定 3 阶有向图邻接矩阵{' '}
            <Tex
              math="A = \begin{pmatrix}0&1&0\\0&0&1\\1&1&0\end{pmatrix}"
              size={25}
              color={PAPER.ink}
              style={{ verticalAlign: 'middle', margin: '0 6px' }}
            />
            ，
          </div>
          <div style={{ marginTop: 8 }}>
            求 <Tex math="A^2" size={30} color={PAPER.accent} /> 以及长为{' '}
            <Tex math="2" size={30} color={PAPER.ink} /> 的通路总数和回路总数。
          </div>
        </div>
      ),
      enterF: 205,
    },
    {
      idx: '03',
      tag: 'Dijkstra 计算',
      body: (
        <>
          4 节点带权无向图（
          <Tex
            math="v_1\text{–}v_2\!:\!2,\ v_1\text{–}v_3\!:\!5,\ v_2\text{–}v_3\!:\!1,"
            size={25}
            color={PAPER.ink}
          />{' '}
          <Tex
            math="v_2\text{–}v_4\!:\!6,\ v_3\text{–}v_4\!:\!2"
            size={25}
            color={PAPER.ink}
          />
          ），用 Dijkstra 求 <Tex math="v_1" size={29} color={PAPER.accent} /> 到{' '}
          <Tex math="v_4" size={29} color={PAPER.accent} /> 的最短路径与最短距离。
        </>
      ),
      enterF: 276,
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
        breathIntensity={f >= 370 ? 0 : 0.7}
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
          <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: PAPER.ink }}>
            截屏自测 · 3 道阶梯题
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={455} frame={f} startF={20} durF={20} />
          </div>

          <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 26 }}>
            {quizzes.map((q) => {
              const t = easeOutQuart(prog(f, q.enterF, 18));
              return (
                <div
                  key={q.idx}
                  style={{
                    paddingBottom: 22,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                      {q.idx}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: PAPER.muted }}>
                      {q.tag}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_SERIF,
                      fontSize: 30,
                      fontWeight: 600,
                      color: PAPER.ink,
                      lineHeight: 1.54,
                    }}
                  >
                    {q.body}
                  </div>
                </div>
              );
            })}
          </div>

          {f >= 386 && (
            <div
              style={{
                marginTop: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 388, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: PAPER.soft }}>
                握手定理 · 邻接矩阵 · Dijkstra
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
